import type { PromptEntry } from "@/lib/prompts/types";

function entry(
  id: string,
  title: string,
  prompt: string,
  category: string,
  locale: PromptEntry["locale"],
  description?: string,
): PromptEntry {
  const now = Date.now();
  return {
    id,
    title,
    prompt,
    category,
    locale,
    description,
    createdAt: now,
    updatedAt: now,
  };
}

export function createSeedPrompts(): PromptEntry[] {
  return [
    entry(
      "seed-smm-plan",
      "SMM-план на неделю",
      "Составь SMM-план для телеграм-канала академии на неделю: темы постов, форматы, время публикации и призывы к действию.",
      "Маркетинг",
      "ru",
      "Готовый план публикаций для соцсетей",
    ),
    entry(
      "seed-audience",
      "Портрет целевой аудитории",
      "Опиши портрет целевой аудитории для маркетинговой кампании: демография, интересы, боли и каналы коммуникации.",
      "Маркетинг",
      "ru",
      "Разбор аудитории перед запуском кампании",
    ),
    entry(
      "seed-summarize-ru",
      "Резюмировать текст",
      "Пожалуйста, кратко и понятно резюмируйте следующий текст, выделив ключевые мысли и выводы:\n\n",
      "Аналитика",
      "ru",
      "Сократите любой текст до ключевых пунктов",
    ),
    entry(
      "seed-analyze-data",
      "Проанализировать данные",
      "Проанализируй следующие данные: выдели ключевые тенденции, аномалии и дай практические рекомендации:\n\n",
      "Аналитика",
      "ru",
      "Тренды и рекомендации на основе данных",
    ),
    entry(
      "seed-lesson-plan",
      "План лекции",
      "Составь структурированный план лекции по теме: введение, основные вопросы, примеры и вопросы для обсуждения. Тема: ",
      "Образование",
      "ru",
      "Структура занятия для преподавателя",
    ),
    entry(
      "seed-explain-simply",
      "Объяснить просто",
      "Объясните следующую тему простыми словами, как студенту первого курса:\n\n",
      "Образование",
      "ru",
      "Разберите любую тему простым языком",
    ),
    entry(
      "seed-smm-plan-en",
      "Weekly SMM plan",
      "Create a weekly SMM plan for the academy's Telegram channel: post topics, formats, publishing times, and calls to action.",
      "Marketing",
      "en",
      "A ready-made posting plan for social media",
    ),
    entry(
      "seed-audience-en",
      "Target audience profile",
      "Describe the target audience profile for a marketing campaign: demographics, interests, pain points, and communication channels.",
      "Marketing",
      "en",
      "Audience research before launching a campaign",
    ),
    entry(
      "seed-summarize-en",
      "Summarize text",
      "Please summarize the following text clearly and concisely, highlighting the key points and takeaways:\n\n",
      "Analytics",
      "en",
      "Condense any text into clear key points",
    ),
    entry(
      "seed-analyze-data-en",
      "Analyze the data",
      "Analyze the following data: highlight key trends, anomalies, and provide practical recommendations:\n\n",
      "Analytics",
      "en",
      "Trends and recommendations from your data",
    ),
    entry(
      "seed-lesson-plan-en",
      "Lesson plan",
      "Create a structured lesson plan on the topic: introduction, key questions, examples, and discussion prompts. Topic: ",
      "Education",
      "en",
      "A lesson structure for teachers",
    ),
    entry(
      "seed-explain-en",
      "Explain simply",
      "Explain the following topic in simple terms, as if to a first-year student:\n\n",
      "Education",
      "en",
      "Break down any topic in plain language",
    ),
    entry(
      "seed-code-review",
      "Find bugs in this code",
      "Review the following code and find bugs, security issues, and style problems. Suggest concrete fixes:\n\n```\n\n```",
      "General / Общее",
      undefined,
      "Code review for any programming language",
    ),
    entry(
      "seed-improve-prompt",
      "Improve this prompt",
      "Improve the following prompt: make it more specific, add constraints on the output format, and fix ambiguity. The prompt:\n\n",
      "General / Общее",
      undefined,
      "Make any prompt clearer and more effective",
    ),
  ];
}
