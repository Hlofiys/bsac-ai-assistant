import { describe, expect, it } from "vitest";
import {
  pptxDeckSchema,
  pptxSlideSchema,
  slideRegenerationRequestSchema,
  slideGenerationRequestSchema,
} from "@/lib/validation/slides-schema";

const validDeck = {
  title: "Artificial Intelligence in Education",
  slides: [
    { title: "Introduction", bullets: ["What AI is", "Why it matters"] },
    { title: "Conclusion", bullets: ["Key takeaways"] },
  ],
};

describe("slides-schema", () => {
  it("accepts a valid deck", () => {
    const result = pptxDeckSchema.safeParse(validDeck);
    expect(result.success).toBe(true);
  });

  it("rejects an empty deck (no slides)", () => {
    const result = pptxDeckSchema.safeParse({
      title: "Deck",
      slides: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects too many slides", () => {
    const slides = Array.from({ length: 21 }, (_, index) => ({
      title: `Slide ${index + 1}`,
      bullets: ["Point"],
    }));
    const result = pptxDeckSchema.safeParse({ title: "Deck", slides });
    expect(result.success).toBe(false);
  });

  it("rejects overly long bullets", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["x".repeat(401)],
    });
    expect(result.success).toBe(false);
  });

  it("accepts a slide with no bullets (used by title/quote/stats layouts)", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: [],
    });
    expect(result.success).toBe(true);
  });

  it("rejects a slide with too many bullets", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: Array.from({ length: 13 }, () => "b"),
    });
    expect(result.success).toBe(false);
  });

  it("rejects an empty title", () => {
    const result = pptxSlideSchema.safeParse({
      title: "   ",
      bullets: ["b"],
    });
    expect(result.success).toBe(false);
  });

  it("rejects an overly long deck title", () => {
    const result = pptxDeckSchema.safeParse({
      title: "x".repeat(201),
      slides: [{ title: "S", bullets: ["b"] }],
    });
    expect(result.success).toBe(false);
  });

  it("defaults the layout to content", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.layout).toBe("content");
    }
  });

  it("accepts every supported layout", () => {
    const layouts = [
      "title",
      "section",
      "content",
      "two-column",
      "quote",
      "image",
      "stats",
    ];
    for (const layout of layouts) {
      const slide = {
        title: "Slide",
        bullets: ["b"],
        layout,
        quote: layout === "quote" ? "Quote text" : undefined,
        stats:
          layout === "stats" ? [{ value: "10", label: "items" }] : undefined,
      };
      expect(pptxSlideSchema.safeParse(slide).success).toBe(true);
    }
  });

  it("rejects an unknown layout", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
      layout: "fancy",
    });
    expect(result.success).toBe(false);
  });

  it("requires a quote for the quote layout", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
      layout: "quote",
    });
    expect(result.success).toBe(false);
  });

  it("requires stats for the stats layout", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
      layout: "stats",
    });
    expect(result.success).toBe(false);
  });

  it("rejects too many stats", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
      layout: "stats",
      stats: Array.from({ length: 5 }, (_, i) => ({
        value: String(i),
        label: "label",
      })),
    });
    expect(result.success).toBe(false);
  });

  it("accepts an image with a valid URL", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
      layout: "image",
      imageQuery: "office meeting",
      image: {
        url: "https://cdn.pixabay.com/photo/example.jpg",
        caption: "A photo",
      },
    });
    expect(result.success).toBe(true);
  });

  it("rejects an image with an invalid URL", () => {
    const result = pptxSlideSchema.safeParse({
      title: "Slide",
      bullets: ["b"],
      image: { url: "not-a-url" },
    });
    expect(result.success).toBe(false);
  });

  it("accepts layout slides that omit bullets", () => {
    const deck = {
      title: "AI in Education",
      slides: [
        { title: "AI in Education", layout: "title" },
        {
          title: "Impact",
          layout: "stats",
          stats: [{ value: "50%", label: "adoption" }],
        },
        {
          title: "Vision",
          layout: "quote",
          quote: "AI helps teachers focus on students.",
          quoteAuthor: "A teacher",
        },
        { title: "Summary", layout: "section" },
      ],
    };
    const result = pptxDeckSchema.safeParse(deck);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.slides[0]?.bullets).toEqual([]);
      expect(result.data.slides[3]?.layout).toBe("section");
    }
  });

  it("accepts every deck theme", () => {
    const themes = [
      "modern-dark",
      "modern-light",
      "official-dark",
      "official-light",
      "vibrant",
    ];
    for (const theme of themes) {
      const result = pptxDeckSchema.safeParse({
        title: "Deck",
        theme,
        slides: [{ title: "S", bullets: ["b"] }],
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects an unknown deck theme", () => {
    const result = pptxDeckSchema.safeParse({
      title: "Deck",
      theme: "neon",
      slides: [{ title: "S", bullets: ["b"] }],
    });
    expect(result.success).toBe(false);
  });

  it("accepts a theme on the generation request", () => {
    const result = slideGenerationRequestSchema.safeParse({
      topic: "AI in education",
      theme: "official-light",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.theme).toBe("official-light");
    }
  });

  it("accepts Belarusian on the generation request and deck", () => {
    const request = slideGenerationRequestSchema.safeParse({
      topic: "Штучны інтэлект",
      locale: "be",
    });
    expect(request.success).toBe(true);

    const deck = pptxDeckSchema.safeParse({
      title: "Прэзентацыя",
      locale: "be",
      slides: [{ title: "Тэма", bullets: ["Пункт"] }],
    });
    expect(deck.success).toBe(true);
  });

  it("defaults the theme to modern-dark", () => {
    const result = pptxDeckSchema.safeParse({
      title: "Deck",
      slides: [{ title: "S", bullets: ["b"] }],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.theme).toBe("modern-dark");
    }
  });

  it("accepts a valid single-slide regeneration request", () => {
    const result = slideRegenerationRequestSchema.safeParse({
      deck: validDeck,
      index: 1,
      instruction: "Make the conclusion more practical.",
      locale: "en",
    });

    expect(result.success).toBe(true);
  });

  it("rejects a regeneration index outside the deck", () => {
    const result = slideRegenerationRequestSchema.safeParse({
      deck: validDeck,
      index: 2,
      instruction: "Rewrite this slide.",
      locale: "en",
    });

    expect(result.success).toBe(false);
  });

  it("rejects empty regeneration instructions", () => {
    const result = slideRegenerationRequestSchema.safeParse({
      deck: validDeck,
      index: 0,
      instruction: "   ",
      locale: "en",
    });

    expect(result.success).toBe(false);
  });
});
