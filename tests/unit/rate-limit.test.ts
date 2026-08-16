import { describe, expect, it, beforeEach } from "vitest";
import {
  checkRateLimit,
  rateLimitConfig,
  _resetRateLimiterForTests,
} from "@/lib/rate-limit";

function makeRequest(headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/chat", {
    headers: {
      "content-type": "application/json",
      ...headers,
    },
  });
}

describe("rate-limit", () => {
  beforeEach(() => {
    _resetRateLimiterForTests();
    process.env.RATE_LIMIT_WINDOW_MS = "60000";
    process.env.RATE_LIMIT_MAX_REQUESTS = "5";
  });

  it("allows requests under the limit", () => {
    for (let i = 0; i < 5; i += 1) {
      const result = checkRateLimit(
        makeRequest({ "x-forwarded-user": "alice" }),
      );
      expect(result.allowed).toBe(true);
    }
  });

  it("blocks requests over the limit", () => {
    for (let i = 0; i < 5; i += 1) {
      checkRateLimit(makeRequest({ "x-forwarded-user": "bob" }));
    }
    const blocked = checkRateLimit(makeRequest({ "x-forwarded-user": "bob" }));
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("resets after the window", () => {
    process.env.RATE_LIMIT_WINDOW_MS = "1";
    _resetRateLimiterForTests();

    for (let i = 0; i < 5; i += 1) {
      checkRateLimit(makeRequest({ "x-forwarded-user": "carol" }));
    }
    const blocked = checkRateLimit(
      makeRequest({ "x-forwarded-user": "carol" }),
    );
    expect(blocked.allowed).toBe(false);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const after = checkRateLimit(
          makeRequest({ "x-forwarded-user": "carol" }),
        );
        expect(after.allowed).toBe(true);
        resolve();
      }, 30);
    });
  });

  it("treats different users independently", () => {
    for (let i = 0; i < 5; i += 1) {
      checkRateLimit(makeRequest({ "x-forwarded-user": "alice" }));
    }
    const blockedAlice = checkRateLimit(
      makeRequest({ "x-forwarded-user": "alice" }),
    );
    const allowedBob = checkRateLimit(
      makeRequest({ "x-forwarded-user": "bob" }),
    );
    expect(blockedAlice.allowed).toBe(false);
    expect(allowedBob.allowed).toBe(true);
  });

  it("falls back to x-forwarded-for when user header is absent", () => {
    for (let i = 0; i < 5; i += 1) {
      checkRateLimit(makeRequest({ "x-forwarded-for": "203.0.113.1" }));
    }
    const blocked = checkRateLimit(
      makeRequest({ "x-forwarded-for": "203.0.113.1" }),
    );
    expect(blocked.allowed).toBe(false);
  });

  it("exposes the configured window and max", () => {
    const config = rateLimitConfig();
    expect(config.windowMs).toBe(60000);
    expect(config.maxRequests).toBe(5);
  });
});
