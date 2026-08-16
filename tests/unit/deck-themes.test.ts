import { describe, expect, it } from "vitest";
import {
  computeVariation,
  deckSeedOf,
  getDeckTheme,
  DECK_THEMES,
} from "@/lib/deck-themes";

describe("deck-themes", () => {
  it("resolves every theme id", () => {
    for (const id of Object.keys(DECK_THEMES)) {
      expect(getDeckTheme(id).id).toBe(id);
    }
  });

  it("falls back to modern-dark for unknown or missing ids", () => {
    expect(getDeckTheme("neon").id).toBe("modern-dark");
    expect(getDeckTheme(undefined).id).toBe("modern-dark");
    expect(getDeckTheme(null).id).toBe("modern-dark");
  });

  it("light themes use light backgrounds and dark text", () => {
    const light = getDeckTheme("modern-light");
    expect(light.mode).toBe("light");
    expect(light.bg).toBe("FFFFFF");
    expect(light.text).toBe("0F172A");
  });

  it("is deterministic for the same deck seed", () => {
    const seed = deckSeedOf({
      title: "AI in Education",
      slides: [
        { layout: "title", title: "Intro" },
        { layout: "content", title: "Basics" },
      ],
    });
    expect(computeVariation(seed)).toEqual(computeVariation(seed));
  });

  it("produces different variations for different decks", () => {
    const seedA = deckSeedOf({
      title: "AI in Education",
      slides: [{ layout: "content", title: "Basics" }],
    });
    const seedB = deckSeedOf({
      title: "Quantum Computing",
      slides: [{ layout: "content", title: "Fundamentals" }],
    });
    const a = computeVariation(seedA);
    const b = computeVariation(seedB);

    const equal =
      a.accentOffset === b.accentOffset &&
      a.marker === b.marker &&
      a.cardRadius === b.cardRadius &&
      a.contentCard === b.contentCard &&
      a.twoColumnStyle === b.twoColumnStyle &&
      a.statStyle === b.statStyle;

    expect(equal).toBe(false);
  });

  it("always returns a marker and valid accent offset", () => {
    for (let i = 0; i < 50; i += 1) {
      const variation = computeVariation(`seed-${i}`);
      expect(variation.marker.length).toBeGreaterThan(0);
      expect(variation.accentOffset).toBeGreaterThanOrEqual(0);
    }
  });
});
