import { generateText } from "ai";
import { apiError } from "@/lib/api-error";
import { getDeepseekChatModel, getDeepseekSettings } from "@/lib/ai/deepseek";
import {
  buildSingleSlideRegenerationPrompt,
  SINGLE_SLIDE_REGENERATION_SYSTEM_PROMPT,
} from "@/lib/ai/prompts";
import { searchPixabayImage } from "@/lib/images/pixabay";
import { isAllowedPptxImageUrl } from "@/lib/pptx/image-security";
import { checkRateLimit } from "@/lib/rate-limit";
import { tryExtractJson } from "@/lib/safe-json";
import {
  pptxSlideSchema,
  slideRegenerationRequestSchema,
  type PptxSlide,
} from "@/lib/validation/slides-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type GenerationResult =
  { ok: true; slide: PptxSlide } | { ok: false; reason: string };

async function generateSlideOnce(prompt: string): Promise<GenerationResult> {
  const { text } = await generateText({
    model: getDeepseekChatModel(),
    system: SINGLE_SLIDE_REGENERATION_SYSTEM_PROMPT,
    prompt,
    temperature: getDeepseekSettings().temperature,
    maxOutputTokens: 2048,
    timeout: getDeepseekSettings().timeout,
  });

  const jsonResult = tryExtractJson(text);
  if (!jsonResult.ok) {
    return { ok: false, reason: `Invalid JSON: ${jsonResult.error}` };
  }

  const parsed = pptxSlideSchema.safeParse(jsonResult.data);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    return { ok: false, reason: `Schema validation failed (${issues})` };
  }

  return { ok: true, slide: parsed.data };
}

async function attachImage(
  slide: PptxSlide,
  locale: "en" | "ru" | "be",
): Promise<PptxSlide> {
  // Never pass an AI-supplied image URL through. Only the stock provider may attach one.
  const slideWithoutImage = { ...slide };
  delete slideWithoutImage.image;
  if (!slide.imageQuery?.trim()) return slideWithoutImage;

  const image = await searchPixabayImage({
    query: slide.imageQuery.trim().slice(0, 100),
    locale,
  });

  if (!image || !isAllowedPptxImageUrl(image.url)) {
    return slideWithoutImage;
  }

  return { ...slideWithoutImage, image };
}

export async function POST(request: Request) {
  const rateLimit = checkRateLimit(request);

  if (!rateLimit.allowed) {
    return apiError(
      "RATE_LIMITED",
      "You are sending too many requests. Please wait a moment.",
      429,
      { retryAfterMs: rateLimit.retryAfterMs },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("BAD_REQUEST", "Request body must be valid JSON.", 400);
  }

  const parsed = slideRegenerationRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("BAD_REQUEST", "Invalid slide regeneration request.", 400, {
      issues: parsed.error.issues.slice(0, 5).map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  const { deck, index, instruction, locale } = parsed.data;
  const prompt = buildSingleSlideRegenerationPrompt(
    deck,
    index,
    instruction,
    locale,
  );

  try {
    const generation = await generateSlideOnce(prompt);
    if (!generation.ok) {
      console.error(
        `[api/slides/regenerate] generation failed: ${generation.reason}`,
      );
      return apiError(
        "INVALID_AI_OUTPUT",
        "The AI service returned an invalid response. Please try again.",
        502,
      );
    }

    const slide = await attachImage(generation.slide, locale);
    return Response.json(
      { success: true, slide },
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("[api/slides/regenerate] generation failed:", error);

    if (error instanceof Error && error.name === "AI_APICallError") {
      const statusCode = (error as { statusCode?: number }).statusCode;
      if (statusCode === 401 || statusCode === 429) {
        return apiError(
          statusCode === 401 ? "UNAUTHORIZED" : "DEEPSEEK_ERROR",
          statusCode === 401
            ? "The AI service rejected the API key. Please contact the administrator."
            : "The AI service is busy. Please try again in a moment.",
          502,
        );
      }
    }

    return apiError(
      "DEEPSEEK_ERROR",
      "The AI service is unavailable right now.",
      502,
    );
  }
}
