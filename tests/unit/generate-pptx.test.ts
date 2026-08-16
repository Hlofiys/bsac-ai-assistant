import { describe, expect, it } from "vitest";
import { generatePptxBuffer, slugifyFileName } from "@/lib/pptx/generate-pptx";
import type { PptxDeck } from "@/lib/validation/slides-schema";

const validDeck: PptxDeck = {
  title: "Artificial Intelligence in Education",
  slides: [
    {
      title: "Introduction",
      bullets: ["What AI is", "Why it matters", "Where it is used"],
      layout: "content",
    },
    {
      title: "Conclusion",
      bullets: ["Key takeaways", "Next steps"],
      layout: "content",
    },
  ],
};

describe("generate-pptx", () => {
  it("generates an output buffer with PPTX magic bytes", async () => {
    const buffer = await generatePptxBuffer({ deck: validDeck });

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(1000);

    // PPTX is a ZIP archive: starts with "PK" (0x50 0x4B).
    expect(buffer[0]).toBe(0x50);
    expect(buffer[1]).toBe(0x4b);
  });

  it("handles long titles safely", async () => {
    const longTitle = "x".repeat(200);
    const deck: PptxDeck = {
      title: longTitle,
      slides: [
        {
          title: "y".repeat(140),
          bullets: ["b".repeat(400), "another bullet"],
          layout: "content",
        },
      ],
    };

    const buffer = await generatePptxBuffer({ deck });
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer[0]).toBe(0x50);
    expect(buffer[1]).toBe(0x4b);
  });

  it("handles a deck with the maximum number of slides", async () => {
    const slides = Array.from({ length: 20 }, (_, index) => ({
      title: `Slide ${index + 1}`,
      bullets: ["Point one", "Point two", "Point three"],
      layout: "content" as const,
    }));

    const buffer = await generatePptxBuffer({
      deck: { title: "Big deck", slides },
    });
    expect(Buffer.isBuffer(buffer)).toBe(true);
  });

  it("renders every layout without throwing", async () => {
    const deck: PptxDeck = {
      title: "Layout variety",
      slides: [
        { title: "Intro", bullets: ["Welcome"], layout: "title" },
        { title: "Chapter", bullets: ["New part"], layout: "section" },
        {
          title: "Facts",
          bullets: ["Point one", "Point two", "Point three", "Point four"],
          layout: "content",
        },
        {
          title: "Compare",
          bullets: ["Left one", "Left two", "Right one", "Right two"],
          layout: "two-column",
        },
        {
          title: "Thought",
          bullets: ["Reflection"],
          layout: "quote",
          quote: "Keep learning.",
          quoteAuthor: "Someone",
        },
        {
          title: "Gallery",
          bullets: ["Shot", "Light"],
          layout: "image",
          imageQuery: "sunset",
          image: { url: "https://example.com/photo.jpg" },
        },
        {
          title: "Numbers",
          bullets: ["Growth"],
          layout: "stats",
          stats: [
            { value: "42%", label: "increase" },
            { value: "3x", label: "faster" },
          ],
        },
        { title: "The End", bullets: ["Thanks"], layout: "section" },
      ],
    };

    const buffer = await generatePptxBuffer({ deck });
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer[0]).toBe(0x50);
    expect(buffer[1]).toBe(0x4b);
  });

  it("falls back to content layout when an image slide has no image", async () => {
    const deck: PptxDeck = {
      title: "No photo",
      slides: [
        {
          title: "Missing photo",
          bullets: ["Still renders"],
          layout: "image",
          imageQuery: "anything",
        },
      ],
    };

    const buffer = await generatePptxBuffer({ deck });
    expect(Buffer.isBuffer(buffer)).toBe(true);
  });

  it("slugifies file names", () => {
    expect(slugifyFileName("Artificial Intelligence in Education!")).toBe(
      "artificial-intelligence-in-education",
    );
    expect(slugifyFileName("  Spaces  and  Dashes  ")).toBe(
      "spaces-and-dashes",
    );
    expect(slugifyFileName("Café Résumé")).toBe("cafe-resume");
    expect(slugifyFileName("---")).toBe("bsac-presentation");
    expect(slugifyFileName("")).toBe("bsac-presentation");
  });

  it("limits slug length to 80 characters", () => {
    const slug = slugifyFileName("x".repeat(200));
    expect(slug.length).toBeLessThanOrEqual(80);
  });
});
