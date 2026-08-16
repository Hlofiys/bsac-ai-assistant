import { describe, expect, it } from "vitest";
import { extractJsonFromString, tryExtractJson } from "@/lib/safe-json";

describe("safe-json", () => {
  it("parses valid JSON", () => {
    const result = tryExtractJson('{"title":"Deck","slides":[]}');
    expect(result.ok).toBe(true);
    expect(result.ok && result.data).toEqual({
      title: "Deck",
      slides: [],
    });
  });

  it("extracts JSON inside markdown fences", () => {
    const text =
      'Here is the result:\n```json\n{"title":"AI","slides":[{"title":"Intro","bullets":["a"]}]}\n```\nDone.';
    const result = tryExtractJson(text);
    expect(result.ok).toBe(true);
    expect(result.ok && result.data).toEqual({
      title: "AI",
      slides: [{ title: "Intro", bullets: ["a"] }],
    });
  });

  it("extracts JSON from a plain code fence without language", () => {
    const text = '```\n{"a": 1}\n```';
    const result = tryExtractJson(text);
    expect(result.ok).toBe(true);
    expect(result.ok && result.data).toEqual({ a: 1 });
  });

  it("extracts the first balanced object surrounded by prose", () => {
    const text =
      'Sure! Here is your outline: {"title": "T", "slides": [{"title": "S", "bullets": ["b1", "b2"]}]} Hope this helps!';
    const result = tryExtractJson(text);
    expect(result.ok).toBe(true);
    expect(result.ok && result.data).toEqual({
      title: "T",
      slides: [{ title: "S", bullets: ["b1", "b2"] }],
    });
  });

  it("extracts arrays as well", () => {
    const result = tryExtractJson('Here: ["a", "b"]');
    expect(result.ok).toBe(true);
    expect(result.ok && result.data).toEqual(["a", "b"]);
  });

  it("returns a controlled failure for invalid JSON", () => {
    const result = tryExtractJson("This is not JSON at all");
    expect(result.ok).toBe(false);
    expect(result.ok || typeof result.error).toBe("string");
  });

  it("returns a controlled failure for empty input", () => {
    const result = tryExtractJson("   ");
    expect(result.ok).toBe(false);
  });

  it("returns null via the convenience wrapper on failure", () => {
    expect(extractJsonFromString("not json")).toBeNull();
  });

  it("handles nested braces inside strings", () => {
    const text = '{"title": "has {brace} inside", "slides": []}';
    const result = tryExtractJson(text);
    expect(result.ok).toBe(true);
    expect(result.ok && result.data).toEqual({
      title: "has {brace} inside",
      slides: [],
    });
  });
});
