import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { searchPixabayImage } from "@/lib/images/pixabay";

describe("pixabay", () => {
  beforeEach(() => {
    process.env.DEEPSEEK_API_KEY = "sk-test";
    process.env.PIXABAY_API_KEY = "pixabay-test-key";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.PIXABAY_API_KEY;
  });

  it("returns null when no PIXABAY_API_KEY is configured", async () => {
    delete process.env.PIXABAY_API_KEY;
    vi.resetModules();
    const fresh = await import("@/lib/images/pixabay");

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await fresh.searchPixabayImage({
      query: "office team",
      locale: "en",
    });

    expect(result).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns the first image hit with its caption", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        total: 1,
        hits: [
          {
            largeImageURL: "https://cdn.pixabay.com/large-1.jpg",
            tags: "office, team",
          },
          { largeImageURL: "https://cdn.pixabay.com/large-2.jpg" },
        ],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await searchPixabayImage({
      query: "office team",
      locale: "en",
    });

    expect(result).toEqual({
      url: "https://cdn.pixabay.com/large-1.jpg",
      caption: "office",
    });

    const url = fetchMock.mock.calls[0]?.[0];
    expect(String(url)).toContain("https://pixabay.com/api/");
    expect(String(url)).toContain("key=pixabay-test-key");
    expect(String(url)).toContain("q=office+team");
    expect(String(url)).toContain("safesearch=true");
  });

  it("returns null when no photo matches", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ total: 0, hits: [] }),
      }),
    );

    const result = await searchPixabayImage({
      query: "nothing found",
      locale: "en",
    });

    expect(result).toBeNull();
  });

  it("falls back to Russian Pixabay search for Belarusian", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ total: 0, hits: [] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await searchPixabayImage({ query: "акадэмія", locale: "be" });

    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("lang=ru");
  });

  it("returns null when the API responds with an error status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 429 }),
    );

    const result = await searchPixabayImage({
      query: "busy service",
      locale: "en",
    });

    expect(result).toBeNull();
  });

  it("returns null when the request throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network down")),
    );

    const result = await searchPixabayImage({
      query: "offline",
      locale: "ru",
    });

    expect(result).toBeNull();
  });
});
