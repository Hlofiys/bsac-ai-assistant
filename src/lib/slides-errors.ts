import { isApiErrorBody } from "@/lib/api-error";
import type { Dictionary } from "@/lib/i18n/dictionaries";

/**
 * Map an API error response body to a friendly, non-technical message.
 * Falls back based on HTTP status when no structured body is available.
 */
export function getFriendlyApiMessage(
  data: unknown,
  status: number,
  dict: Dictionary,
): string {
  const errors = dict.slides.errors;

  if (isApiErrorBody(data)) {
    const code = data.error.code;

    if (code === "RATE_LIMITED") {
      return errors.rateLimited;
    }
    if (code === "UNAUTHORIZED" || code === "FORBIDDEN") {
      return errors.serviceUnavailable;
    }
    if (code === "TIMEOUT") {
      return errors.timeout;
    }
    if (code === "DEEPSEEK_ERROR" || code === "INVALID_AI_OUTPUT") {
      return errors.serviceUnavailableRetry;
    }
    if (code === "PPTX_GENERATION_FAILED") {
      return errors.pptxFailed;
    }
    if (code === "BAD_REQUEST") {
      return errors.badRequest;
    }

    return errors.generic;
  }

  if (status === 429) {
    return errors.rateLimited;
  }
  if (status >= 500) {
    return errors.generic;
  }
  if (status === 400 || status === 422) {
    return errors.badRequest;
  }

  return errors.generic;
}