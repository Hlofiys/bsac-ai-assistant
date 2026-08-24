import { describe, expect, it } from "vitest";
import { serverEnvSchema } from "@/lib/validation/env-schema";

describe("env-schema", () => {
  it("requires a non-empty API key", () => {
    const result = serverEnvSchema.safeParse({ DEEPSEEK_API_KEY: "" });
    expect(result.success).toBe(false);
  });

  it("defaults model, base URL, and numeric settings", () => {
    const parsed = serverEnvSchema.parse({ DEEPSEEK_API_KEY: "sk-test" });
    expect(parsed.DEEPSEEK_MODEL).toBe("deepseek-chat");
    expect(parsed.DEEPSEEK_BASE_URL).toBe("https://api.deepseek.com/v1");
    expect(parsed.DEEPSEEK_TEMPERATURE).toBe(0.4);
    expect(parsed.DEEPSEEK_MAX_TOKENS).toBe(2048);
    expect(parsed.DEEPSEEK_TIMEOUT_MS).toBe(60000);
    expect(parsed.KNOWLEDGE_DATA_DIR).toBe("./data/knowledge");
    expect(parsed.ADMIN_PASSWORD).toBeUndefined();
  });

  it("allows a disabled admin password but rejects short values", () => {
    expect(
      serverEnvSchema.safeParse({
        DEEPSEEK_API_KEY: "sk-test",
        ADMIN_PASSWORD: "",
      }).success,
    ).toBe(true);
    expect(
      serverEnvSchema.safeParse({
        DEEPSEEK_API_KEY: "sk-test",
        ADMIN_PASSWORD: "short",
      }).success,
    ).toBe(false);
  });

  it("coerces numeric string values", () => {
    const parsed = serverEnvSchema.parse({
      DEEPSEEK_API_KEY: "sk-test",
      DEEPSEEK_TEMPERATURE: "0.7",
      DEEPSEEK_MAX_TOKENS: "1024",
      DEEPSEEK_TIMEOUT_MS: "30000",
    });
    expect(parsed.DEEPSEEK_TEMPERATURE).toBe(0.7);
    expect(parsed.DEEPSEEK_MAX_TOKENS).toBe(1024);
    expect(parsed.DEEPSEEK_TIMEOUT_MS).toBe(30000);
  });

  it("rejects an invalid base URL", () => {
    const result = serverEnvSchema.safeParse({
      DEEPSEEK_API_KEY: "sk-test",
      DEEPSEEK_BASE_URL: "not-a-url",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a temperature outside 0-2", () => {
    const result = serverEnvSchema.safeParse({
      DEEPSEEK_API_KEY: "sk-test",
      DEEPSEEK_TEMPERATURE: "2.5",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-positive max tokens", () => {
    const result = serverEnvSchema.safeParse({
      DEEPSEEK_API_KEY: "sk-test",
      DEEPSEEK_MAX_TOKENS: "0",
    });
    expect(result.success).toBe(false);
  });
});
