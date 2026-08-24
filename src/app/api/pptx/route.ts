import { apiError } from "@/lib/api-error";
import { generatePptxBuffer, slugifyFileName } from "@/lib/pptx/generate-pptx";
import { isAllowedPptxImageUrl } from "@/lib/pptx/image-security";
import { checkRateLimit } from "@/lib/rate-limit";
import { pptxDeckSchema } from "@/lib/validation/slides-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

  const parsed = pptxDeckSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "BAD_REQUEST",
      "Invalid deck. The deck must contain a title and at least one slide with title and bullets.",
      400,
      {
        issues: parsed.error.issues.slice(0, 5).map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    );
  }

  const deck = parsed.data;
  const unsafeImage = deck.slides.find(
    (slide) => slide.image && !isAllowedPptxImageUrl(slide.image.url),
  );

  if (unsafeImage?.image) {
    return apiError(
      "BAD_REQUEST",
      "Deck images must come from the configured stock image provider.",
      400,
      { url: unsafeImage.image.url },
    );
  }

  const fileName = `${slugifyFileName(deck.title)}.pptx`;

  try {
    const buffer = await generatePptxBuffer({ deck, fileName });

    const asciiFileName = fileName
      .replace(/[^\x20-\x7E]/g, "")
      .replace(/["\\]/g, "_");

    const encodedName = encodeURIComponent(fileName);

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${asciiFileName}"; filename*=UTF-8''${encodedName}`,
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/pptx] generation failed:", error);

    return apiError(
      "PPTX_GENERATION_FAILED",
      "Could not generate the PowerPoint file. Please try again.",
      500,
    );
  }
}
