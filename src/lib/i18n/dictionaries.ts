export const locales = ["en", "ru"] as const;

export type Locale = (typeof locales)[number];

export const DEFAULT_LOCALE: Locale = "ru";

export const en = {
  logoAlt: "{appName} logo",
  localeToggle: {
    label: "Change language",
    russian: "Русский",
    english: "English",
  },
  theme: {
    toggle: "Toggle theme",
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  ui: {
    closeToast: "Close toast",
  },
  sessions: {
    toggle: "Toggle chat list",
    label: "Chats",
    newChat: "New chat",
    empty: "No chats yet. Start a new one!",
    delete: "Delete",
    cancel: "Cancel",
    deleteConfirmTitle: "Delete chat?",
    deleteConfirmDescription: "This chat will be permanently removed from this browser.",
  },
  chat: {
    inputLabel: "Chat message",
    inputPlaceholder:
      "Type your message… (Enter to send, Shift+Enter for a new line)",
    inputPlaceholderMobile: "Type your message…",
    send: "Send message",
    stop: "Stop generating",
    retry: "Retry",
    messagesLabel: "Chat messages",
    attach: "Attach files",
    removeFile: "Remove {name}",
    filesLabel: "Attached files",
    errors: {
      rateLimited: "You are sending too many requests. Please wait a moment.",
      serviceUnavailable: "The AI service is unavailable right now.",
      timeout: "The request took too long. Please try again.",
      serviceUnavailableRetry:
        "The AI service is unavailable right now. Please try again.",
      fileTooLarge: 'File "{name}" is too large (max {size} MB).',
      tooManyFiles: "You can attach up to {count} files.",
      unsupportedFile:
        'File "{name}" is not supported. Use PDF, DOCX, TXT, or code files (images are not supported).',
      fileReadFailed: 'The file "{name}" could not be processed.',
      generic: "Something went wrong. Please try again.",
    },
  },
  presets: {
    ariaLabel: "Preset prompts",
    toggle: "Prompts",
    summarize: {
      label: "Summarize text",
      prompt: "Please summarize the following text clearly and concisely:\n\n",
      description: "Condense any text into clear key points",
    },
    meetingNotes: {
      label: "Create meeting notes",
      prompt:
        "Turn the following notes into structured meeting notes with agenda, decisions, and action items:\n\n",
      description: "Structure agenda, decisions, and action items",
    },
    explain: {
      label: "Explain simply",
      prompt: "Explain the following topic in simple terms:\n\n",
      description: "Break down any topic in plain language",
    },
    presentationOutline: {
      label: "Create presentation outline",
      prompt:
        "Create a presentation outline about the following topic. Include slide titles and key points:\n\n",
      description: "Outline slides and key points for a talk",
    },
  },
  slides: {
    trigger: "Generate PowerPoint",
    title: "Generate PowerPoint",
    description:
      "Describe your topic and we will draft a complete slide deck with the AI, then you can preview and download it as a .pptx file.",
    topicLabel: "Topic *",
    topicPlaceholder: "e.g. Artificial Intelligence in Education",
    audienceLabel: "Audience",
    audiencePlaceholder: "e.g. BSAC students",
    slideCountLabel: "Number of slides",
    instructionsLabel: "Additional instructions",
    instructionsPlaceholder: "e.g. Keep it practical and example-driven",
    themeLabel: "Style",
    themes: {
      "modern-dark": "Modern dark",
      "modern-light": "Modern light",
      "official-dark": "Official dark",
      "official-light": "Official light",
      vibrant: "Vibrant",
    },
    validation: {
      topicMin: "Topic must be at least 3 characters.",
      topicMax: "Topic must be 500 characters or fewer.",
      slideCount: "Number of slides must be an integer between 3 and 20.",
    },
    genericError: "Something went wrong. Please try again.",
    downloadError: "Could not download the presentation. Please try again.",
    generateAgain: "Generate again",
    download: "Download PowerPoint",
    generating: "Generating slides…",
    generate: "Generate slides",
    errors: {
      rateLimited: "You are sending too many requests. Please wait a moment.",
      serviceUnavailable: "The AI service is unavailable right now.",
      timeout: "The request took too long. Please try again.",
      serviceUnavailableRetry:
        "The AI service is unavailable right now. Please try again.",
      pptxFailed: "Could not generate the PowerPoint file. Please try again.",
      badRequest: "Please check your input and try again.",
      generic: "Something went wrong. Please try again.",
    },
    preview: {
      slidesGenerated: ["{count} slide generated", "{count} slides generated"],
      layouts: {
        title: "Title",
        section: "Section",
        content: "Content",
        "two-column": "Two columns",
        quote: "Quote",
        image: "Image",
        stats: "Stats",
      },
    },
  },
  errorPage: {
    title: "Something went wrong",
    description: "An unexpected error occurred. Please try again.",
    retry: "Try again",
  },
  notFound: {
    title: "Page not found",
    description: "The page you are looking for does not exist.",
    home: "Back to home",
  },
};

export const ru = {
  logoAlt: "Логотип {appName}",
  localeToggle: {
    label: "Сменить язык",
    russian: "Русский",
    english: "English",
  },
  theme: {
    toggle: "Переключить тему",
    light: "Светлая",
    dark: "Тёмная",
    system: "Системная",
  },
  ui: {
    closeToast: "Закрыть уведомление",
  },
  sessions: {
    toggle: "Переключить список чатов",
    label: "Чаты",
    newChat: "Новый чат",
    empty: "Чатов пока нет. Начните новый!",
    delete: "Удалить",
    cancel: "Отмена",
    deleteConfirmTitle: "Удалить чат?",
    deleteConfirmDescription:
      "Этот чат будет безвозвратно удалён из этого браузера.",
  },
  chat: {
    inputLabel: "Сообщение",
    inputPlaceholder:
      "Введите сообщение… (Enter — отправить, Shift+Enter — новая строка)",
    inputPlaceholderMobile: "Введите сообщение…",
    send: "Отправить сообщение",
    stop: "Остановить генерацию",
    retry: "Повторить",
    messagesLabel: "Сообщения чата",
    attach: "Прикрепить файлы",
    removeFile: "Удалить {name}",
    filesLabel: "Прикреплённые файлы",
    errors: {
      rateLimited: "Вы отправляете слишком много запросов. Подождите немного.",
      serviceUnavailable: "Сейчас ИИ-сервис недоступен.",
      timeout: "Запрос занял слишком много времени. Попробуйте ещё раз.",
      serviceUnavailableRetry:
        "Сейчас ИИ-сервис недоступен. Попробуйте ещё раз.",
      fileTooLarge: "Файл «{name}» слишком большой (максимум {size} МБ).",
      tooManyFiles: "Можно прикрепить не более {count} файлов.",
      unsupportedFile:
        "Файл «{name}» не поддерживается. Используйте PDF, DOCX, TXT или файлы с кодом (изображения не поддерживаются).",
      fileReadFailed: "Не удалось обработать файл «{name}».",
      generic: "Что-то пошло не так. Попробуйте ещё раз.",
    },
  },
  presets: {
    ariaLabel: "Готовые запросы",
    toggle: "Запросы",
    summarize: {
      label: "Резюмировать текст",
      prompt: "Пожалуйста, кратко и понятно резюмируйте следующий текст:\n\n",
      description: "Сократите любой текст до ключевых пунктов",
    },
    meetingNotes: {
      label: "Заметки встречи",
      prompt:
        "Преобразуйте следующие заметки в структурированный протокол встречи с повесткой, решениями и пунктами действий:\n\n",
      description: "Структурируйте повестку, решения и пункты действий",
    },
    explain: {
      label: "Объяснить просто",
      prompt: "Объясните следующую тему простыми словами:\n\n",
      description: "Разберите любую тему простым языком",
    },
    presentationOutline: {
      label: "План презентации",
      prompt:
        "Создайте план презентации по следующей теме. Включите заголовки слайдов и ключевые пункты:\n\n",
      description: "План слайдов и ключевых пунктов для выступления",
    },
  },
  slides: {
    trigger: "Создать PowerPoint",
    title: "Создать PowerPoint",
    description:
      "Опишите тему, и мы подготовим полный комплект слайдов с помощью ИИ, после чего вы сможете просмотреть и скачать его в формате .pptx.",
    topicLabel: "Тема *",
    topicPlaceholder: "Например, искусственный интеллект в образовании",
    audienceLabel: "Аудитория",
    audiencePlaceholder: "Например, студенты БГАС",
    slideCountLabel: "Количество слайдов",
    instructionsLabel: "Дополнительные указания",
    instructionsPlaceholder:
      "Например, сделайте материал практичным и с примерами",
    themeLabel: "Стиль",
    themes: {
      "modern-dark": "Современный тёмный",
      "modern-light": "Современный светлый",
      "official-dark": "Официальный тёмный",
      "official-light": "Официальный светлый",
      vibrant: "Яркий",
    },
    validation: {
      topicMin: "Тема должна содержать не менее 3 символов.",
      topicMax: "Тема должна содержать не более 500 символов.",
      slideCount: "Количество слайдов должно быть целым числом от 3 до 20.",
    },
    genericError: "Что-то пошло не так. Попробуйте ещё раз.",
    downloadError: "Не удалось скачать презентацию. Попробуйте ещё раз.",
    generateAgain: "Создать заново",
    download: "Скачать PowerPoint",
    generating: "Генерация слайдов…",
    generate: "Создать слайды",
    errors: {
      rateLimited: "Вы отправляете слишком много запросов. Подождите немного.",
      serviceUnavailable: "Сейчас ИИ-сервис недоступен.",
      timeout: "Запрос занял слишком много времени. Попробуйте ещё раз.",
      serviceUnavailableRetry:
        "Сейчас ИИ-сервис недоступен. Попробуйте ещё раз.",
      pptxFailed: "Не удалось создать файл PowerPoint. Попробуйте ещё раз.",
      badRequest: "Проверьте введённые данные и попробуйте ещё раз.",
      generic: "Что-то пошло не так. Попробуйте ещё раз.",
    },
    preview: {
      slidesGenerated: [
        "{count} слайд создан",
        "{count} слайда создано",
        "{count} слайдов создано",
      ],
      layouts: {
        title: "Титульный",
        section: "Раздел",
        content: "Контент",
        "two-column": "Две колонки",
        quote: "Цитата",
        image: "Изображение",
        stats: "Статистика",
      },
    },
  },
  errorPage: {
    title: "Что-то пошло не так",
    description: "Произошла непредвиденная ошибка. Попробуйте ещё раз.",
    retry: "Попробовать снова",
  },
  notFound: {
    title: "Страница не найдена",
    description: "Страница, которую вы ищете, не существует.",
    home: "На главную",
  },
};

export type Dictionary = typeof en;

export const dictionaries: Record<Locale, Dictionary> = { en, ru };

export function interpolate(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match,
  );
}

export function plural(
  locale: Locale,
  count: number,
  forms: readonly string[],
): string {
  const one = forms[0] ?? "";
  const few = forms[1] ?? one;
  const many = forms[2] ?? few;

  let selected: string;
  if (locale === "ru") {
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (mod10 === 1 && mod100 !== 11) {
      selected = one;
    } else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
      selected = few;
    } else {
      selected = many;
    }
  } else {
    selected = count === 1 ? one : few;
  }

  return interpolate(selected, { count });
}
