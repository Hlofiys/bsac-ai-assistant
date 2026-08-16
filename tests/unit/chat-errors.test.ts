import { describe, expect, it } from "vitest";
import { getFriendlyChatError } from "@/lib/chat-errors";
import { dictionaries } from "@/lib/i18n/dictionaries";

describe("chat-errors", () => {
  const dict = dictionaries.en;

  it("maps bad request with filename to a file error message", () => {
    const error = new Error(
      JSON.stringify({
        success: false,
        error: {
          code: "BAD_REQUEST",
          message: "The file \"broken.pdf\" could not be processed.",
          details: { filename: "broken.pdf" },
        },
      }),
    );
    expect(getFriendlyChatError(error, dict)).toBe(
      'The file "broken.pdf" could not be processed.',
    );
  });

  it("maps rate limited errors", () => {
    const error = new Error(
      JSON.stringify({
        success: false,
        error: { code: "RATE_LIMITED", message: "slow down" },
      }),
    );
    expect(getFriendlyChatError(error, dict)).toBe(dict.chat.errors.rateLimited);
  });

  it("falls back to the generic message for unknown errors", () => {
    expect(getFriendlyChatError(new Error("boom"), dict)).toBe(
      dict.chat.errors.generic,
    );
  });

  it("interpolates the filename in the russian dictionary", () => {
    const error = new Error(
      JSON.stringify({
        success: false,
        error: {
          code: "BAD_REQUEST",
          message: "x",
          details: { filename: "report.pdf" },
        },
      }),
    );
    expect(getFriendlyChatError(error, dictionaries.ru)).toBe(
      'Не удалось обработать файл «report.pdf».',
    );
  });
});