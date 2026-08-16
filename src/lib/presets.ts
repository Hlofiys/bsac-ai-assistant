import type { Locale } from "@/lib/i18n/dictionaries";

export type PresetPrompt = {
  id: string;
  label: string;
  prompt: string;
  description?: string;
};

export const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: "summarize",
    label: "Summarize text",
    prompt: "Please summarize the following text clearly and concisely:\n\n",
    description: "Condense any text into clear key points",
  },
  {
    id: "meeting-notes",
    label: "Create meeting notes",
    prompt:
      "Turn the following notes into structured meeting notes with agenda, decisions, and action items:\n\n",
    description: "Structure agenda, decisions, and action items",
  },
  {
    id: "explain",
    label: "Explain simply",
    prompt: "Explain the following topic in simple terms:\n\n",
    description: "Break down any topic in plain language",
  },
  {
    id: "presentation-outline",
    label: "Create presentation outline",
    prompt:
      "Create a presentation outline about the following topic. Include slide titles and key points:\n\n",
    description: "Outline slides and key points for a talk",
  },
];

export const RUSSIAN_PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: "summarize",
    label: "Резюмировать текст",
    prompt: "Пожалуйста, кратко и понятно резюмируйте следующий текст:\n\n",
    description: "Сократите любой текст до ключевых пунктов",
  },
  {
    id: "meeting-notes",
    label: "Заметки встречи",
    prompt:
      "Преобразуйте следующие заметки в структурированный протокол встречи с повесткой, решениями и пунктами действий:\n\n",
    description: "Структурируйте повестку, решения и пункты действий",
  },
  {
    id: "explain",
    label: "Объяснить просто",
    prompt: "Объясните следующую тему простыми словами:\n\n",
    description: "Разберите любую тему простым языком",
  },
  {
    id: "presentation-outline",
    label: "План презентации",
    prompt:
      "Создайте план презентации по следующей теме. Включите заголовки слайдов и ключевые пункты:\n\n",
    description: "План слайдов и ключевых пунктов для выступления",
  },
];

export function getPresetPrompts(locale: Locale): PresetPrompt[] {
  return locale === "ru" ? RUSSIAN_PRESET_PROMPTS : PRESET_PROMPTS;
}
