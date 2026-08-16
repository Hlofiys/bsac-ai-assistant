import { isApiErrorBody } from "@/lib/api-error";
import {
  interpolate,
  type Dictionary,
} from "@/lib/i18n/dictionaries";

/**
 * Map an error to a friendly, non-technical user-facing message.
 * Never exposes stack traces or internal details.
 */
export function getFriendlyChatError(
  error: unknown,
  dict: Dictionary,
): string {
  const errors = dict.chat.errors;

  if (error instanceof Error) {
    const cause = (error as { cause?: unknown }).cause;
    const body =
      (typeof cause === "string" ? tryParseBody(cause) : cause) ??
      tryParseBody(error.message);

    if (isApiErrorBody(body)) {
      const code = body.error.code;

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
      if (code === "BAD_REQUEST") {
        const details = body.error.details as
          | { filename?: string }
          | undefined;
        if (details?.filename) {
          return interpolate(errors.fileReadFailed, {
            name: details.filename,
          });
        }
      }
    }

    return errors.generic;
  }

  return errors.generic;
}

function tryParseBody(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}
