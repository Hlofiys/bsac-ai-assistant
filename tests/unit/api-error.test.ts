import { describe, expect, it } from "vitest";
import { apiError, isApiErrorBody, isApiErrorCode } from "@/lib/api-error";

describe("api-error", () => {
  it("returns a standardized error shape", async () => {
    const response = apiError("BAD_REQUEST", "Invalid input", 400, {
      field: "topic",
    });

    expect(response.status).toBe(400);

    const body = (await response.json()) as unknown;
    expect(isApiErrorBody(body)).toBe(true);

    const error = (
      body as { error: { code: string; message: string; details: unknown } }
    ).error;
    expect(error.code).toBe("BAD_REQUEST");
    expect(error.message).toBe("Invalid input");
    expect(error.details).toEqual({ field: "topic" });
  });

  it("omits details when not provided", async () => {
    const response = apiError("RATE_LIMITED", "Too many requests", 429);
    const body = (await response.json()) as {
      error: { details?: unknown };
    };
    expect(body.error.details).toBeUndefined();
  });

  it("exposes no stack traces", async () => {
    const response = apiError("INTERNAL_ERROR", "Something went wrong", 500);
    const body = (await response.json()) as { error: Record<string, unknown> };
    expect(JSON.stringify(body)).not.toContain("at ");
    expect(JSON.stringify(body)).not.toContain("stack");
  });

  it("recognizes known error codes", () => {
    expect(isApiErrorCode("BAD_REQUEST")).toBe(true);
    expect(isApiErrorCode("DEEPSEEK_ERROR")).toBe(true);
    expect(isApiErrorCode("NOPE")).toBe(false);
  });

  it("validates the body shape", () => {
    expect(
      isApiErrorBody({ success: false, error: { code: "X", message: "m" } }),
    ).toBe(true);
    expect(isApiErrorBody({ success: true })).toBe(false);
    expect(isApiErrorBody("nope")).toBe(false);
    expect(isApiErrorBody(null)).toBe(false);
  });
});
