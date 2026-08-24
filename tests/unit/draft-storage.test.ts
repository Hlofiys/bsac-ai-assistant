import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearDraft,
  loadDraft,
  saveDraft,
  scheduleDraftSave,
  SLIDE_DRAFT_STORAGE_KEY,
} from "@/lib/slides/draft-storage";
import type { PptxDeck } from "@/lib/validation/slides-schema";

function createStorage(): Storage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    clear: () => values.clear(),
    key: (index) => [...values.keys()][index] ?? null,
    get length() {
      return values.size;
    },
  };
}

const deck: PptxDeck = {
  title: "Draft presentation",
  theme: "modern-light",
  locale: "en",
  slides: [
    {
      title: "Opening",
      bullets: ["A saved change"],
      layout: "content",
    },
  ],
};

describe("slide draft storage", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorage());
    clearDraft();
  });

  afterEach(() => {
    clearDraft();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("saves and loads a validated deck", () => {
    expect(saveDraft(deck)).toBe(true);
    expect(loadDraft()).toEqual(deck);
  });

  it("does not save an invalid deck", () => {
    expect(
      saveDraft({
        ...deck,
        slides: [{ title: "", bullets: [], layout: "content" }],
      } as PptxDeck),
    ).toBe(false);
    expect(loadDraft()).toBeNull();
  });

  it("debounces scheduled saves", () => {
    vi.useFakeTimers();

    scheduleDraftSave(deck);
    expect(loadDraft()).toBeNull();

    vi.advanceTimersByTime(299);
    expect(loadDraft()).toBeNull();

    vi.advanceTimersByTime(1);
    expect(loadDraft()).toEqual(deck);
  });

  it("falls back to null and clears corrupt JSON", () => {
    localStorage.setItem(SLIDE_DRAFT_STORAGE_KEY, "not-json");

    expect(loadDraft()).toBeNull();
    expect(localStorage.getItem(SLIDE_DRAFT_STORAGE_KEY)).toBeNull();
  });

  it("clears a valid JSON value that fails deck validation", () => {
    localStorage.setItem(
      SLIDE_DRAFT_STORAGE_KEY,
      JSON.stringify({ title: "Missing slides", slides: [] }),
    );

    expect(loadDraft()).toBeNull();
    expect(localStorage.getItem(SLIDE_DRAFT_STORAGE_KEY)).toBeNull();
  });

  it("cancels a pending save when cleared", () => {
    vi.useFakeTimers();

    scheduleDraftSave(deck);
    clearDraft();
    vi.runAllTimers();

    expect(loadDraft()).toBeNull();
  });
});
