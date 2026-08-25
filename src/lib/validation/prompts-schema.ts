import { z } from "zod";

export const promptInputSchema = z.object({
  title: z.string().trim().min(1).max(120),
  prompt: z.string().trim().min(1).max(8000),
  description: z.string().trim().max(500).optional().default(""),
  category: z.string().trim().min(1).max(80),
  locale: z.enum(["en", "ru", "be"]).optional(),
  id: z.string().trim().max(100).optional(),
});

export type PromptInputSchema = z.infer<typeof promptInputSchema>;

export const promptDeleteSchema = z.object({
  id: z.string().trim().min(1).max(100),
});

export const promptLocaleQuerySchema = z.enum(["en", "ru", "be"]).optional();
