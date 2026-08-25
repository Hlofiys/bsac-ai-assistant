export const promptLocales = ["en", "ru", "be"] as const;

export type PromptLocale = (typeof promptLocales)[number];

export type PromptEntry = {
  id: string;
  title: string;
  prompt: string;
  description?: string;
  category: string;
  locale?: PromptLocale;
  createdAt: number;
  updatedAt: number;
};

export type PromptInput = {
  title: string;
  prompt: string;
  description?: string;
  category: string;
  locale?: PromptLocale;
};

export type PromptIndex = {
  version: 1;
  prompts: PromptEntry[];
};

export function isPromptLocale(value: unknown): value is PromptLocale {
  return (
    typeof value === "string" &&
    (promptLocales as readonly string[]).includes(value)
  );
}