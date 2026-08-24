const ERROR_CODES = [
  "BAD_REQUEST",
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "RATE_LIMITED",
  "TIMEOUT",
  "DEEPSEEK_ERROR",
  "INVALID_AI_OUTPUT",
  "PPTX_GENERATION_FAILED",
  "KNOWLEDGE_NOT_CONFIGURED",
  "INTERNAL_ERROR",
] as const;

export type ApiErrorCode = (typeof ERROR_CODES)[number];

export type ApiErrorBody = {
  success: false;
  error: {
    code: ApiErrorCode | string;
    message: string;
    details?: unknown;
  };
};

/**
 * Build a standardized JSON error response body.
 * Never includes stack traces or secrets.
 */
export function apiError(
  code: ApiErrorCode | string,
  message: string,
  status: number,
  details?: unknown,
): Response {
  const body: ApiErrorBody = {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };

  return Response.json(body, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function isApiErrorCode(code: string): code is ApiErrorCode {
  return (ERROR_CODES as readonly string[]).includes(code);
}

export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.success === false &&
    typeof v.error === "object" &&
    v.error !== null &&
    typeof (v.error as Record<string, unknown>).code === "string" &&
    typeof (v.error as Record<string, unknown>).message === "string"
  );
}
