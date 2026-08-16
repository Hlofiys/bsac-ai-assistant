import { streamText } from "ai";
import { apiError } from "@/lib/api-error";
import { getDeepseekChatModel, getDeepseekSettings } from "@/lib/ai/deepseek";
import { buildChatSystemPrompt } from "@/lib/ai/prompts";
import {
  FileReadError,
  UnsupportedFileTypeError,
  buildFileTextBlock,
  extractFileText,
} from "@/lib/files/extract-file-text";
import { MAX_EXTRACTED_CHARS_TOTAL } from "@/lib/files/file-limits";
import { checkRateLimit } from "@/lib/rate-limit";
import { chatRequestSchema, type ChatMessage } from "@/lib/validation/chat-schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function resolveMessageContent(
  message: ChatMessage,
): Promise<{ content: string } | { errorFilename: string }> {
  if (message.role !== "user" || !message.attachments?.length) {
    return { content: message.content };
  }

  let content = message.content;
  let budget = MAX_EXTRACTED_CHARS_TOTAL;

  for (const attachment of message.attachments) {
    try {
      const text = await extractFileText(attachment);
      content += buildFileTextBlock(attachment.filename, text, budget);
      budget -= Math.min(text.length, budget);
    } catch (error) {
      const filename =
        error instanceof UnsupportedFileTypeError || error instanceof FileReadError
          ? error.filename
          : attachment.filename;

      if (!(error instanceof UnsupportedFileTypeError)) {
        console.error(`[api/chat] failed to process attachment ${filename}:`, error);
      }

      return { errorFilename: filename };
    }
  }

  return { content };
}

function toModelMessages(
  messages: { role: ChatMessage["role"]; content: string }[],
) {
  return messages.map((message) => ({
    role: message.role,
    content: message.content,
  }));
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

  const parsed = chatRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiError(
      "BAD_REQUEST",
      "Invalid chat request. Messages must be an array of { role, content } objects.",
      400,
      {
        issues: parsed.error.issues.slice(0, 5).map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    );
  }

  try {
    const { messages, locale } = parsed.data;

    const resolved: { role: ChatMessage["role"]; content: string }[] = [];

    for (const message of messages) {
      const result = await resolveMessageContent(message);
      if ("errorFilename" in result) {
        return apiError(
          "BAD_REQUEST",
          `The file "${result.errorFilename}" could not be processed.`,
          400,
          { filename: result.errorFilename },
        );
      }
      resolved.push({ role: message.role, content: result.content });
    }

    const result = streamText({
      model: getDeepseekChatModel(),
      system: buildChatSystemPrompt(locale),
      messages: toModelMessages(resolved),
      temperature: getDeepseekSettings().temperature,
      maxOutputTokens: getDeepseekSettings().maxOutputTokens,
      timeout: getDeepseekSettings().timeout,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("[api/chat] failed to start stream:", error);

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
      "DEEPSEEK_ERROR",
      "The AI service is unavailable right now.",
      502,
    );
  }
}