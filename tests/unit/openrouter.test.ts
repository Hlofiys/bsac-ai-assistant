import { describe, expect, it, vi } from "vitest";
import {
  buildOpenRouterParams,
  createRoutingFetch,
} from "@/lib/ai/deepseek";
import { serverEnvSchema } from "@/lib/validation/env-schema";

function env(overrides: Record<string, string | undefined>) {
  return serverEnvSchema.parse({
    DEEPSEEK_API_KEY: "test-key",
    ...overrides,
  });
}

describe("buildOpenRouterParams", () => {
  it("returns null when not using OpenRouter", () => {
    const parsed = env({
      DEEPSEEK_BASE_URL: "https://api.deepseek.com/v1",
    });

    expect(buildOpenRouterParams(parsed)).toBeNull();
  });

  it("sorts by latency by default on OpenRouter", () => {
    const parsed = env({
      DEEPSEEK_BASE_URL: "https://openrouter.ai/api/v1",
    });

    expect(buildOpenRouterParams(parsed)).toEqual({
      provider: { sort: "latency" },
    });
  });

  it("honors a custom sort strategy", () => {
    const parsed = env({
      DEEPSEEK_BASE_URL: "https://openrouter.ai/api/v1",
      OPENROUTER_SORT: "throughput",
    });

    expect(buildOpenRouterParams(parsed)?.provider?.sort).toBe("throughput");
  });

  it("adds provider order and fallback route when configured", () => {
    const parsed = env({
      DEEPSEEK_BASE_URL: "https://openrouter.ai/api/v1",
      OPENROUTER_PROVIDER_ORDER: "deepseek, chutes",
      OPENROUTER_ROUTE: "fallback",
    });

    expect(buildOpenRouterParams(parsed)).toEqual({
      provider: { sort: "latency", order: ["deepseek", "chutes"] },
      route: "fallback",
    });
  });

  it("does not use fallback route without a provider order", () => {
    const parsed = env({
      DEEPSEEK_BASE_URL: "https://openrouter.ai/api/v1",
      OPENROUTER_ROUTE: "fallback",
    });

    expect(buildOpenRouterParams(parsed)).toEqual({
      provider: { sort: "latency" },
    });
  });
});

describe("createRoutingFetch", () => {
  it("injects routing params into JSON request bodies", async () => {
    const sent: { input: RequestInfo | URL; init?: RequestInit }[] = [];
    const realFetch = (input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({ input, init });
      return Promise.resolve(new Response(null, { status: 200 }));
    };
    vi.stubGlobal("fetch", realFetch);

    try {
      const routingFetch = createRoutingFetch({
        provider: { sort: "latency", order: ["deepseek", "chutes"] },
        route: "fallback",
      });
      const body = JSON.stringify({ model: "deepseek/deepseek-chat", messages: [] });

      await routingFetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "content-length": String(body.length),
        },
        body,
      });
    } finally {
      vi.unstubAllGlobals();
    }

    expect(sent).toHaveLength(1);
    const capturedBody = JSON.parse(sent[0]?.init?.body as string);
    expect(capturedBody.provider).toEqual({
      sort: "latency",
      order: ["deepseek", "chutes"],
    });
    expect(capturedBody.route).toBe("fallback");
    expect(new Headers(sent[0]?.init?.headers).has("content-length")).toBe(
      false,
    );
  });

  it("passes non-JSON requests through unchanged", async () => {
    const sent: { input: RequestInfo | URL; init?: RequestInit }[] = [];
    const realFetch = (input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({ input, init });
      return Promise.resolve(new Response(null, { status: 200 }));
    };
    vi.stubGlobal("fetch", realFetch);

    try {
      const routingFetch = createRoutingFetch({
        provider: { sort: "latency" },
      });
      await routingFetch("https://openrouter.ai/api/v1/models", {
        method: "GET",
      });
    } finally {
      vi.unstubAllGlobals();
    }

    expect(sent).toHaveLength(1);
    expect(sent[0]?.init?.body).toBeUndefined();
  });
});
