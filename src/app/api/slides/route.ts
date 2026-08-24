import { generateText } from "ai";
import { apiError } from "@/lib/api-error";
import { getDeepseekChatModel, getDeepseekSettings } from "@/lib/ai/deepseek";
import {
  buildSlidesUserPrompt,
  SLIDES_RETRY_PROMPT,
  SLIDES_SYSTEM_PROMPT,
} from "@/lib/ai/prompts";
import {
  FileReadError,
  UnsupportedFileTypeError,
  buildFileTextBlock,
  extractFileText,
  truncateText,
} from "@/lib/files/extract-file-text";
import { MAX_EXTRACTED_CHARS_TOTAL } from "@/lib/files/file-limits";
import { searchPixabayImage } from "@/lib/images/pixabay";
import { isAllowedPptxImageUrl } from "@/lib/pptx/image-security";
import { checkRateLimit } from "@/lib/rate-limit";
import { tryExtractJson } from "@/lib/safe-json";
import {
  pptxDeckSchema,
  slideGenerationRequestSchema,
  type SlideGenerationRequest,
  type PptxDeck,
} from "@/lib/validation/slides-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type GenerationResult =
  { ok: true; deck: PptxDeck } | { ok: false; reason: string };

function logGenerationFailure(
  promptLabel: string,
  result: {
    ok: false;
    reason: string;
  },
): void {
  console.error(
    `[api/slides] ${promptLabel} generation failed: ${result.reason}`,
  );
}

async function generateDeckOnce(
  userPrompt: string,
  systemPrompt: string,
): Promise<GenerationResult> {
  const { text } = await generateText({
    model: getDeepseekChatModel(),
    system: systemPrompt,
    prompt: userPrompt,
    temperature: getDeepseekSettings().temperature,
    maxOutputTokens: 4096,
    timeout: getDeepseekSettings().timeout,
  });

  const jsonResult = tryExtractJson(text);
  if (!jsonResult.ok) {
    return {
      ok: false,
      reason: `Invalid JSON: ${jsonResult.error}. Model output: ${text
        .replace(/\s+/g, " ")
        .slice(0, 500)}`,
    };
  }

  const parsed = pptxDeckSchema.safeParse(jsonResult.data);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .slice(0, 5)
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    return {
      ok: false,
      reason: `Schema validation failed (${issues}). Model output: ${text
        .replace(/\s+/g, " ")
        .slice(0, 500)}`,
    };
  }

  return { ok: true, deck: parsed.data };
}

async function extractSlideDocumentText(
  files: SlideGenerationRequest["files"],
): Promise<string> {
  let budget = MAX_EXTRACTED_CHARS_TOTAL;
  const blocks: string[] = [];

  for (const file of files) {
    if (budget <= 0) break;
    const text = await extractFileText(file);
    const capped = truncateText(text, budget);
    blocks.push(buildFileTextBlock(file.filename, capped, budget));
    budget -= Math.min(text.length, budget);
  }

  return blocks.join("\n");
}

/**
 * Resolve a free stock photo for every slide that asks for one.
 * Runs searches in parallel; failures degrade to image-less slides.
 */
async function attachImages(
  deck: PptxDeck,
  locale: "en" | "ru" | "be",
): Promise<PptxDeck> {
  const slides = await Promise.all(
    deck.slides.map(async (slide) => {
      if (!slide.imageQuery?.trim() || slide.image) return slide;

      const image = await searchPixabayImage({
        query: slide.imageQuery.trim().slice(0, 100),
        locale,
      });

      if (!image || !isAllowedPptxImageUrl(image.url)) return slide;

      return { ...slide, image };
    }),
  );

  return { ...deck, slides };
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

  const parsed = slideGenerationRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "BAD_REQUEST",
      "Invalid slide generation request. Topic is required (3-500 characters), slide count must be between 3 and 20.",
      400,
      {
        issues: parsed.error.issues.slice(0, 5).map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    );
  }

  const { topic, audience, slideCount, additionalInstructions, locale, theme } =
    parsed.data;

  try {
    const documentText = await extractSlideDocumentText(parsed.data.files);
    const userPrompt = buildSlidesUserPrompt(
      topic,
      audience,
      slideCount,
      additionalInstructions,
      locale,
      theme,
      documentText,
    );
    let generation = await generateDeckOnce(userPrompt, SLIDES_SYSTEM_PROMPT);

    if (!generation.ok) {
      logGenerationFailure("initial", generation);
      // Retry once with a corrective prompt.
      generation = await generateDeckOnce(
        `${userPrompt}\n\n${SLIDES_RETRY_PROMPT}`,
        SLIDES_SYSTEM_PROMPT,
      );
      if (!generation.ok) {
        logGenerationFailure("retry", generation);
      }
    }

    if (!generation.ok) {
      return apiError(
        "INVALID_AI_OUTPUT",
        "The AI service returned an invalid response. Please try again.",
        502,
      );
    }

    const deck = await attachImages(generation.deck, locale);
    const deckWithTheme = { ...deck, locale, ...(theme ? { theme } : {}) };

    return Response.json(
      { success: true, deck: deckWithTheme },
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    if (error instanceof UnsupportedFileTypeError || error instanceof FileReadError) {
      return apiError(
        "BAD_REQUEST",
        `The file "${error.filename}" could not be processed.`,
        400,
        { filename: error.filename },
      );
    }
    console.error("[api/slides] generation failed:", error);

    if (error instanceof Error && error.name === "AI_APICallError") {
      const statusCode = (error as { statusCode?: number }).statusCode;

      if (statusCode === 401) {
        return apiError(
          "UNAUTHORIZED",
          "The AI service rejected the API key. Please contact the administrator.",
          502,
        );
      }

      if (statusCode === 429) {
        return apiError(
          "DEEPSEEK_ERROR",
          "The AI service is busy. Please try again in a moment.",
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
