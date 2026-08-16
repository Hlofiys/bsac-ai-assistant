import { z } from "zod";
import { DECK_THEME_IDS } from "@/lib/deck-themes";

export const deckThemeSchema = z.enum(DECK_THEME_IDS).default("modern-dark");
export type DeckThemeId = z.infer<typeof deckThemeSchema>;

export const slideGenerationRequestSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(3, "Topic must be at least 3 characters")
    .max(500),
  audience: z.string().trim().max(300).optional().default(""),
  slideCount: z.coerce.number().int().min(3).max(20).default(8),
  additionalInstructions: z.string().trim().max(1000).optional().default(""),
  locale: z.enum(["en", "ru"]).default("ru"),
  theme: deckThemeSchema.optional(),
});

export type SlideGenerationRequest = z.infer<
  typeof slideGenerationRequestSchema
>;

export const slideLayoutSchema = z.enum([
  "title",
  "section",
  "content",
  "two-column",
  "quote",
  "image",
  "stats",
]);

export type SlideLayout = z.infer<typeof slideLayoutSchema>;

export const slideImageSchema = z.object({
  url: z.url("Image url must be a valid URL").max(2000),
  caption: z.string().trim().max(200).optional(),
});

export const slideStatSchema = z.object({
  value: z.string().trim().min(1).max(40),
  label: z.string().trim().min(1).max(80),
});

export const pptxSlideSchema = z
  .object({
    title: z.string().trim().min(1).max(140),
    bullets: z
      .array(z.string().trim().min(1).max(400))
      .max(12)
      .optional()
      .default([]),
    layout: slideLayoutSchema.optional().default("content"),
    imageQuery: z
      .string()
      .trim()
      .max(100)
      .optional()
      .describe(
        "A short English search phrase for a free stock photo, e.g. 'team meeting office'",
      ),
    image: slideImageSchema.optional(),
    quote: z.string().trim().max(600).optional(),
    quoteAuthor: z.string().trim().max(120).optional(),
    stats: z.array(slideStatSchema).min(1).max(4).optional(),
  })
  .superRefine((slide, ctx) => {
    if (slide.layout === "quote" && !slide.quote?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["quote"],
        message: "Quote layout requires a quote",
      });
    }
    if (slide.layout === "stats" && !slide.stats?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["stats"],
        message: "Stats layout requires at least one stat",
      });
    }
  });

export const pptxDeckSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slides: z.array(pptxSlideSchema).min(1).max(20),
  theme: deckThemeSchema.optional(),
});

export type PptxSlide = z.infer<typeof pptxSlideSchema>;
export type PptxDeck = z.infer<typeof pptxDeckSchema>;
