import "server-only";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { getServerEnv, type ServerEnv } from "@/lib/validation/env-schema";

let cachedModel: LanguageModel | null = null;

export type OpenRouterParams = {
  provider?: {
    sort?: "latency" | "throughput" | "price";
    order?: string[];
  };
  route?: "fallback";
};

function isOpenRouter(baseUrl: string): boolean {
  return /openrouter\.ai/i.test(baseUrl);
}

/**
 * Build the OpenRouter routing parameters for a request body.
 * Only applied when the base URL is OpenRouter. Sorting by latency
 * removes the default price-auction grace period, which is the main
 * cause of slow first tokens on OpenRouter. An explicit provider order
 * with `route: "fallback"` pins providers and skips grace entirely.
 */
export function buildOpenRouterParams(env: ServerEnv): OpenRouterParams | null {
  if (!isOpenRouter(env.DEEPSEEK_BASE_URL)) return null;

  const order = env.OPENROUTER_PROVIDER_ORDER.split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const provider: OpenRouterParams["provider"] = {};
  if (env.OPENROUTER_SORT) {
    provider.sort = env.OPENROUTER_SORT;
  }
  if (order.length > 0) {
    provider.order = order;
  }

  const params: OpenRouterParams = {};
  if (Object.keys(provider).length > 0) {
    params.provider = provider;
  }
  if (order.length > 0 && env.OPENROUTER_ROUTE === "fallback") {
    params.route = "fallback";
  }

  return Object.keys(params).length > 0 ? params : null;
}

export function createRoutingFetch(params: OpenRouterParams): typeof fetch {
  return async (input, init) => {
    const body = typeof init?.body === "string" ? init.body : null;

    if (body !== null) {
      try {
        const parsed = JSON.parse(body) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          Object.assign(parsed, params);
          const headers = new Headers(init?.headers);
          headers.delete("content-length");
          return fetch(input, { ...init, headers, body: JSON.stringify(parsed) });
        }
      } catch {
        // Not a JSON body; pass the request through unchanged.
      }
    }

    return fetch(input, init);
  };
}

export function getDeepseekChatModel(): LanguageModel {
  if (cachedModel) return cachedModel;

  const env = getServerEnv();
  const openRouterParams = buildOpenRouterParams(env);

  const provider = createOpenAI({
    apiKey: env.DEEPSEEK_API_KEY,
    baseURL: env.DEEPSEEK_BASE_URL,
    name: "deepseek",
    fetch: openRouterParams ? createRoutingFetch(openRouterParams) : undefined,
  });

  cachedModel = provider.chat(env.DEEPSEEK_MODEL);
  return cachedModel;
}

export function getDeepseekSettings() {
  const env = getServerEnv();
  return {
    temperature: env.DEEPSEEK_TEMPERATURE,
    maxOutputTokens: env.DEEPSEEK_MAX_TOKENS,
    timeout: env.DEEPSEEK_TIMEOUT_MS,
  };
}