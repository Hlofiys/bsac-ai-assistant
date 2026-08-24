import { apiError } from "@/lib/api-error";
import { buildDocx } from "@/lib/documents/build-docx";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  actionItemsResultSchema,
  documentDocxRequestSchema,
  letterResultSchema,
} from "@/lib/validation/documents-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function slugify(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "document";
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

  const requestResult = documentDocxRequestSchema.safeParse(body);
  if (!requestResult.success) {
    return apiError("BAD_REQUEST", "Invalid document export request.", 400);
  }

  const { kind, result } = requestResult.data;
  const parsed =
    kind === "letter"
      ? letterResultSchema.safeParse(result)
      : actionItemsResultSchema.safeParse(result);

  if (!parsed.success) {
    return apiError("BAD_REQUEST", "The document result is invalid.", 400, {
      issues: parsed.error.issues.slice(0, 5),
    });
  }

  try {
    let buffer: Buffer;
    let title: string;
    if (kind === "letter") {
      const letter = letterResultSchema.parse(result);
      buffer = await buildDocx("letter", letter);
      title = letter.subject;
    } else {
      const actionItems = actionItemsResultSchema.parse(result);
      buffer = await buildDocx("action-items", actionItems);
      title = actionItems.title;
    }
    const filename = `${slugify(title)}.docx`;
    const asciiFilename = filename.replace(/[^\x20-\x7E]/g, "_");

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[api/documents/docx] generation failed:", error);
    return apiError(
      "INTERNAL_ERROR",
      "Could not generate the Word document. Please try again.",
      500,
    );
  }
}
