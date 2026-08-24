import { generateObject } from "ai";
import { apiError } from "@/lib/api-error";
import { getDeepseekChatModel, getDeepseekSettings } from "@/lib/ai/deepseek";
import {
  buildDocumentActionPrompt,
  DOCUMENT_ACTION_SYSTEM_PROMPTS,
} from "@/lib/ai/prompts";
import {
  FileReadError,
  UnsupportedFileTypeError,
  buildFileTextBlock,
  extractFileText,
  truncateText,
} from "@/lib/files/extract-file-text";
import { MAX_EXTRACTED_CHARS_TOTAL } from "@/lib/files/file-limits";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  actionItemsResultSchema,
  documentsRequestSchema,
  letterResultSchema,
  quizResultSchema,
  type DocumentsRequest,
} from "@/lib/validation/documents-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function repairJsonText(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return fenced?.[1]?.trim() ?? text.trim();
}

async function extractDocumentContext(
  files: DocumentsRequest["files"],
): Promise<string> {
  const blocks: string[] = [];
  let budget = MAX_EXTRACTED_CHARS_TOTAL;

  for (const file of files) {
    if (budget <= 0) break;
    const text = await extractFileText(file);
    const capped = truncateText(text, budget);
    blocks.push(buildFileTextBlock(file.filename, capped, budget));
    budget -= Math.min(text.length, budget);
  }

  return blocks.join("\n");
}

async function generateDocumentResult(
  action: Exclude<DocumentsRequest["action"], "presentation">,
  documentText: string,
  locale: DocumentsRequest["locale"],
) {
  const settings = getDeepseekSettings();
  const common = {
    model: getDeepseekChatModel(),
    system: DOCUMENT_ACTION_SYSTEM_PROMPTS[action],
    prompt: buildDocumentActionPrompt(action, documentText, locale),
    temperature: settings.temperature,
    // Keep model reasoning enabled while reserving most of the output budget
    // for the structured response. OpenRouter maps this to reasoning_effort=low.
    reasoning: "low" as const,
    maxOutputTokens: Math.max(settings.maxOutputTokens, 4096),
    timeout: settings.timeout,
    maxRetries: 1,
    repairText: async ({ text }: { text: string }) => repairJsonText(text),
  } as const;

  if (action === "quiz") {
    const result = await generateObject({
      ...common,
      schema: quizResultSchema,
    });
    return result.object;
  }

  if (action === "action-items") {
    const result = await generateObject({
      ...common,
      schema: actionItemsResultSchema,
    });
    return result.object;
  }

  const result = await generateObject({
    ...common,
    schema: letterResultSchema,
  });
  return result.object;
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

  const parsed = documentsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(
      "BAD_REQUEST",
      "Invalid document request. Attach at least one supported file.",
      400,
      {
        issues: parsed.error.issues.slice(0, 5).map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    );
  }

  const { action, files, locale } = parsed.data;
  if (action === "presentation") {
    return Response.json({ success: true, action });
  }

  try {
    const documentText = await extractDocumentContext(files);
    const result = await generateDocumentResult(action, documentText, locale);
    return Response.json({ success: true, action, result });
  } catch (error) {
    const filename =
      error instanceof UnsupportedFileTypeError ||
      error instanceof FileReadError
        ? error.filename
        : undefined;

    if (filename) {
      if (!(error instanceof UnsupportedFileTypeError)) {
        console.error(`[api/documents] failed to process ${filename}:`, error);
      }
      return apiError(
        "BAD_REQUEST",
        `The file "${filename}" could not be processed.`,
        400,
        { filename },
      );
    }

    console.error("[api/documents] generation failed:", error);
    if (
      error instanceof Error &&
      error.name === "AI_APICallError" &&
      "statusCode" in error &&
      (error as { statusCode?: number }).statusCode === 401
    ) {
      return apiError(
        "UNAUTHORIZED",
        "The AI service rejected the API key. Please contact the administrator.",
        502,
      );
    }

    return apiError(
      "INVALID_AI_OUTPUT",
      "The AI service returned an invalid response. Please try again.",
      502,
    );
  }
}
