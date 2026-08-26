export const locales = ["en", "ru", "be"] as const;

export type Locale = (typeof locales)[number];

export const DEFAULT_LOCALE: Locale = "ru";

export const en = {
  logoAlt: "{appName} logo",
  localeToggle: {
    label: "Change language",
    russian: "Русский",
    english: "English",
    belarusian: "Беларуская",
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
  export: {
    exportedAt: "Exported at",
    user: "You",
    assistant: "Assistant",
    attachments: "Attachments",
    noText: "(No text)",
  },
  sessions: {
    toggle: "Toggle chat list",
    label: "Chats",
    newChat: "New chat",
    empty: "No chats yet. Start a new one!",
    delete: "Delete",
    cancel: "Cancel",
    deleteConfirmTitle: "Delete chat?",
    deleteConfirmDescription:
      "This chat will be permanently removed from this browser.",
    searchPlaceholder: "Search chats…",
    searchClear: "Clear chat search",
    noSearchResults: "No chats match your search.",
    actions: "Chat actions",
    rename: "Rename",
    renameTitle: "Rename chat",
    renameDescription: "Choose a name for this chat.",
    renamePlaceholder: "Chat name",
    renameSave: "Save name",
    renameRequired: "Enter a chat name.",
    copyConversation: "Copy conversation",
    exportMarkdown: "Export as Markdown",
    exportJson: "Export as JSON",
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
    copy: "Copy response",
    copied: "Copied to clipboard",
    copyFailed: "Could not copy to clipboard.",
    emptyHint: "How can I help you today?",
    errors: {
      rateLimited: "You are sending too many requests. Please wait a moment.",
      serviceUnavailable: "The AI service is unavailable right now.",
      timeout: "The request took too long. Please try again.",
      serviceUnavailableRetry:
        "The AI service is unavailable right now. Please try again.",
      fileTooLarge: 'File "{name}" is too large (max {size} MB).',
      tooManyFiles: "You can attach up to {count} files.",
      filesTooLarge: "Attached files exceed the {size} MB total limit.",
      unsupportedFile:
        'File "{name}" is not supported. Use PDF, DOCX, TXT, or code files (images are not supported).',
      fileReadFailed: 'The file "{name}" could not be processed.',
      generic: "Something went wrong. Please try again.",
    },
  },
  documents: {
    toolsLabel: "Document tools",
    quiz: "Quiz",
    actionItems: "Action items",
    letter: "Letter",
    presentation: "Presentation",
    close: "Close document tools",
    processing: "Working with the document…",
    error: "Could not create the document result. Please try again.",
    filesSource: "Using attached files",
    quizView: {
      title: "Document quiz",
      instructions:
        "Choose an answer for each question, then reveal your score.",
      reveal: "Reveal score",
      score: "Score: {correct} of {total}",
      correct: "Correct",
      incorrect: "Incorrect",
      explanation: "Explanation",
      unanswered: "Answer all questions first.",
      restart: "Try again",
    },
    actionItemsView: {
      title: "Action items",
      action: "Action",
      owner: "Owner",
      dueDate: "Due date",
      priority: "Priority",
      add: "Add item",
      remove: "Remove item",
      copy: "Copy",
      copied: "Copied",
      markdown: "Download .md",
      docx: "Download .docx",
      empty: "No action items were found.",
    },
    letterView: {
      title: "Letter",
      recipient: "Recipient",
      subject: "Subject",
      salutation: "Salutation",
      body: "Body",
      closing: "Closing",
      sender: "Sender",
      copy: "Copy",
      copied: "Copied",
      markdown: "Download .md",
      docx: "Download .docx",
    },
    exportError: "Could not export the document. Please try again.",
  },
  knowledge: {
    toggle: "Knowledge base",
    enabled: "Knowledge base on",
    disabled: "Knowledge base off",
    tabs: {
      knowledgeBase: "Knowledge base",
      prompts: "Prompts",
    },
    sources: "Sources",
    sourcePage: "page {page}",
    sourceSection: "section {section}",
    noSources: "No matching sources were found.",
    admin: "Knowledge base admin",
    adminTitle: "Knowledge base",
    adminDescription: "Upload trusted reference files used for cited answers.",
    password: "Admin password",
    passwordPlaceholder: "Enter the admin password",
    signIn: "Open knowledge base",
    upload: "Upload files",
    chooseFiles: "Choose files",
    uploadHint: "PDF, DOCX, TXT, and supported code files",
    reindex: "Reindex",
    delete: "Delete",
    filename: "File",
    chunks: "Chunks",
    uploaded: "Uploaded",
    empty: "No knowledge-base files yet.",
    wrongPassword: "The admin password is incorrect.",
    notConfigured:
      "Knowledge-base administration is disabled. Set ADMIN_PASSWORD to a value of at least 8 characters and restart the server.",
    genericError: "Could not update the knowledge base. Please try again.",
  },
  home: {
    titleBefore:
      "We train marketers for the communications industry, skilled in",
    titleHighlightLight: "AI analytics",
    titleAfter: "and",
    titleHighlightDark: "prompt engineering!",
    footerText:
      "Educational institution “Belarusian State Academy of Communications”",
    chatAlt: "AI Chat",
    promptsAlt: "Prompt library",
    servicesAlt: "AI services",
  },
  prompts: {
    title: "Prompt library",
    description: "Pick a ready-made prompt and open it in the chat.",
    searchPlaceholder: "Search prompts…",
    searchClear: "Clear prompt search",
    allCategories: "All categories",
    noResults: "No prompts match your search.",
    empty: "The prompt library is empty yet.",
    loadError: "Could not load the prompt library. Please try again.",
    cardAriaLabel: "Use prompt: {title}",
    promptsCount: "{count} prompt available",
  },
  nav: {
    label: "Sections",
    chat: "AI Chat",
    prompts: "Prompt library",
    services: "AI services",
  },
  services: {
    title: "AI services",
    description: "Useful AI services and tools to help you work and study.",
    open: "Open {name}",
    visit: "Visit website",
    nameLabel: "Service",
    descriptionLabel: "Description",
    deepseek: {
      name: "DeepSeek",
      description:
        "Search, analysis and summarization of information from different sources; work with files (PDF, Word, Excel, PowerPoint, TXT); writing and editing texts, translations; programming; personal assistant: planning, help with learning.",
      url: "https://www.deepseek.com",
    },
    gigachat: {
      name: "GigaChat",
      description:
        "Search, analysis and summarization of information; writing and editing texts, translations; personal assistant: planning, help with learning.",
      url: "https://giga.chat",
    },
    copilot: {
      name: "Microsoft Copilot",
      description:
        "Search, analysis and summarization of information; work with files; writing and editing texts, translations; programming; personal assistant; analysis and generation of images.",
      url: "https://copilot.microsoft.com",
    },
    qwen: {
      name: "Qwen",
      description:
        "Search, analysis and summarization of information; work with files; writing and editing texts, translations; programming; personal assistant; work with images, audio and video.",
      url: "https://chat.qwen.ai",
    },
    yandexgpt: {
      name: "YandexGPT",
      description:
        "Search, analysis and summarization of information; writing and editing texts, translations; programming; personal assistant. Interaction through the Alisa AI assistant.",
      url: "https://alice.yandex.ru",
    },
    chatpdf: {
      name: "ChatPDF",
      description:
        "Search for scientific publications, upload PDF articles and answer questions about their content; text extraction, summarization, translation and comparison of documents; creating and editing presentations.",
      url: "https://www.chatpdf.com",
    },
    elicit: {
      name: "Elicit",
      description:
        "Search for scientific publications, answer questions about their content, extract and structure information, summarize, combine and generalize data from different sources.",
      url: "https://elicit.org",
    },
    magicschool: {
      name: "Magic School",
      description:
        "Over 80 AI tools for teachers and learners: creating educational content, planning learning activities, learner support, document summarization, translations and more.",
      url: "https://www.magicschool.ai",
    },
    fusionbrain: {
      name: "Fusion Brain",
      description:
        "Creating and editing images from text descriptions; creating videos from text descriptions.",
      url: "https://fusionbrain.ai",
    },
    leonardo: {
      name: "Leonardo.AI",
      description:
        "Creating and editing images from text descriptions; creating videos from text descriptions.",
      url: "https://app.leonardo.ai",
    },
    shedevrum: {
      name: "Шедеврум",
      description:
        "Creating and editing images from text descriptions; creating videos from text descriptions.",
      url: "https://shedevrum.ai",
    },
    freetts: {
      name: "FreeTTS",
      description: "Converting text into audio speech.",
      url: "https://freetts.ru",
    },
    soundtype: {
      name: "SoundType AI",
      description:
        "Converting audio and video files (including YouTube videos) into text; editing and translating transcribed text, creating summaries.",
      url: "https://soundtype.ai/ru",
    },
    suno: {
      name: "Suno",
      description:
        "Creating musical compositions (instrumental or with vocals) based on text descriptions.",
      url: "https://suno.com",
    },
    ttsopenai: {
      name: "Text To Speech OpenAI",
      description:
        "Converting text and files (PDF, Word, Excel, PowerPoint, TXT, HTML, EPUB and others) into audio speech.",
      url: "https://ttsopenai.com",
    },
    huggingchat: {
      name: "Hugging Chat",
      description:
        "12 available AI models (Llama, Qwen, DeepSeek, Gemma, Mistral, Phi and others); a large set of AI assistants and tools.",
      url: "https://huggingface.co/chat/",
    },
    merlin: {
      name: "Merlin AI",
      description:
        "About 20 AI models; free access to Gemini 2.5, Grok 3, GPT-4.1, DeepSeek R1/V3, Claude 3.5 Sonnet and others.",
      url: "https://www.getmerlin.in",
    },
    monica: {
      name: "Monica",
      description:
        "About 30 AI models (GPT-4.1 mini, Claude 3.5 Haiku, Gemini 2.5 Flash, DeepSeek V3, Llama 3.3, Qwen 3 and others); a large set of AI tools.",
      url: "https://monica.im/ru/home",
    },
    perplexity: {
      name: "Perplexity",
      description:
        "Free access to Sonar and R1 1776, Claude 3.7 Sonnet, GPT-4.1, o4-mini, Gemini 2.5 Pro, Grok 3.",
      url: "https://www.perplexity.ai",
    },
    youcom: {
      name: "You.com",
      description:
        "Over 20 AI models and agents (GPT-4o mini, Grok 2, Qwen 2.5, Gemini 2.0 Flash, Llama 4 and others).",
      url: "https://you.com",
    },
    canva: {
      name: "Canva",
      description:
        "Creating infographics, presentations, posters, brochures, postcards, collages, logos, banners, videos, websites and more.",
      url: "https://www.canva.com",
    },
    clipchamp: {
      name: "Clipchamp",
      description:
        "Creating and editing videos, screen and camera recording, synthesized voiceover, automatic subtitles.",
      url: "https://clipchamp.com",
    },
    flyvi: {
      name: "Flyvi",
      description:
        "Creating infographics, presentations, posters, brochures, postcards, collages, logos, banners and more.",
      url: "https://flyvi.io",
    },
    infogram: {
      name: "Infogram",
      description:
        "Creating infographics, dashboards, presentations, posters and more.",
      url: "https://infogram.com",
    },
    preceden: {
      name: "Preceden",
      description: "Creating timelines.",
      url: "https://www.preceden.com",
    },
    supa: {
      name: "Supa",
      description:
        "Creating infographics, presentations, posters, brochures, postcards, collages, logos, banners, videos, websites and more.",
      url: "https://supa.ru",
    },
  },
  promptAdmin: {
    tab: "Prompts",
    add: "Add prompt",
    edit: "Edit prompt",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    titleLabel: "Title *",
    titlePlaceholder: "e.g. Summarize a meeting",
    categoryLabel: "Category",
    categoryPlaceholder: "e.g. Marketing",
    promptLabel: "Prompt text *",
    promptPlaceholder: "The exact text inserted into the chat input",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Short description shown in the library",
    localeLabel: "Language",
    localeAll: "All languages",
    localeEn: "English",
    localeRu: "Russian",
    localeBe: "Belarusian",
    empty: "No prompts yet. Add the first one!",
    titleRequired: "Enter a prompt title.",
    promptRequired: "Enter the prompt text.",
    categoryRequired: "Enter a category.",
    deleteConfirmTitle: "Delete prompt?",
    deleteConfirmDescription: "This prompt will be removed from the library.",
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
    edit: "Edit",
    delete: "Delete",
    moveUp: "Move up",
    moveDown: "Move down",
    addSlide: "Add slide",
    newSlide: "New slide",
    regenerate: "Regenerate",
    save: "Save",
    cancel: "Cancel",
    restoreDraft: "Restore draft",
    draftRestored: "A saved presentation draft is available.",
    discardDraft: "Discard draft",
    editor: {
      title: "Edit slide",
      description: "Update the content or change the slide layout.",
      titleLabel: "Slide title",
      layoutLabel: "Layout",
      bulletsLabel: "Bullet points",
      bulletLabel: "Bullet point",
      bulletPlaceholder: "Enter a short point",
      addBullet: "Add bullet",
      removeBullet: "Remove bullet",
      quoteLabel: "Quote",
      quoteAuthorLabel: "Author",
      statsLabel: "Statistics",
      statValueLabel: "Stat value",
      statLabelLabel: "Stat label",
      statValuePlaceholder: "Value",
      statLabelPlaceholder: "Label",
      addStat: "Add statistic",
      removeStat: "Remove statistic",
      imageQueryLabel: "Image search phrase",
      imageQueryPlaceholder: "e.g. modern office team",
      regenerateLabel: "Regeneration instructions",
      regeneratePlaceholder:
        "e.g. Make this more practical and add a concrete example",
      regenerateRequired: "Enter instructions for regeneration.",
      invalid: "Check the slide fields and try again.",
    },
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
    belarusian: "Беларуская",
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
  export: {
    exportedAt: "Экспортировано",
    user: "Вы",
    assistant: "Ассистент",
    attachments: "Вложения",
    noText: "(Нет текста)",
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
    searchPlaceholder: "Поиск чатов…",
    searchClear: "Очистить поиск чатов",
    noSearchResults: "По вашему запросу чаты не найдены.",
    actions: "Действия с чатом",
    rename: "Переименовать",
    renameTitle: "Переименовать чат",
    renameDescription: "Выберите название для этого чата.",
    renamePlaceholder: "Название чата",
    renameSave: "Сохранить название",
    renameRequired: "Введите название чата.",
    copyConversation: "Скопировать диалог",
    exportMarkdown: "Экспортировать в Markdown",
    exportJson: "Экспортировать в JSON",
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
    copy: "Скопировать ответ",
    copied: "Скопировано в буфер обмена",
    copyFailed: "Не удалось скопировать в буфер обмена.",
    emptyHint: "Чем я могу вам помочь?",
    errors: {
      rateLimited: "Вы отправляете слишком много запросов. Подождите немного.",
      serviceUnavailable: "Сейчас ИИ-сервис недоступен.",
      timeout: "Запрос занял слишком много времени. Попробуйте ещё раз.",
      serviceUnavailableRetry:
        "Сейчас ИИ-сервис недоступен. Попробуйте ещё раз.",
      fileTooLarge: "Файл «{name}» слишком большой (максимум {size} МБ).",
      tooManyFiles: "Можно прикрепить не более {count} файлов.",
      filesTooLarge: "Общий размер прикреплённых файлов превышает {size} МБ.",
      unsupportedFile:
        "Файл «{name}» не поддерживается. Используйте PDF, DOCX, TXT или файлы с кодом (изображения не поддерживаются).",
      fileReadFailed: "Не удалось обработать файл «{name}».",
      generic: "Что-то пошло не так. Попробуйте ещё раз.",
    },
  },
  documents: {
    toolsLabel: "Инструменты документов",
    quiz: "Тест",
    actionItems: "Пункты действий",
    letter: "Письмо",
    presentation: "Презентация",
    close: "Закрыть инструменты документов",
    processing: "Работаем с документом…",
    error: "Не удалось создать результат. Попробуйте ещё раз.",
    filesSource: "Используются прикреплённые файлы",
    quizView: {
      title: "Тест по документу",
      instructions: "Выберите ответы и откройте результат, чтобы увидеть счёт.",
      reveal: "Показать результат",
      score: "Результат: {correct} из {total}",
      correct: "Верно",
      incorrect: "Неверно",
      explanation: "Объяснение",
      unanswered: "Сначала ответьте на все вопросы.",
      restart: "Пройти ещё раз",
    },
    actionItemsView: {
      title: "Пункты действий",
      action: "Действие",
      owner: "Ответственный",
      dueDate: "Срок",
      priority: "Приоритет",
      add: "Добавить пункт",
      remove: "Удалить пункт",
      copy: "Копировать",
      copied: "Скопировано",
      markdown: "Скачать .md",
      docx: "Скачать .docx",
      empty: "Пункты действий не найдены.",
    },
    letterView: {
      title: "Письмо",
      recipient: "Получатель",
      subject: "Тема",
      salutation: "Обращение",
      body: "Текст",
      closing: "Заключение",
      sender: "Отправитель",
      copy: "Копировать",
      copied: "Скопировано",
      markdown: "Скачать .md",
      docx: "Скачать .docx",
    },
    exportError: "Не удалось экспортировать документ. Попробуйте ещё раз.",
  },
  knowledge: {
    toggle: "База знаний",
    enabled: "База знаний включена",
    disabled: "База знаний выключена",
    tabs: {
      knowledgeBase: "База знаний",
      prompts: "Промпты",
    },
    sources: "Источники",
    sourcePage: "страница {page}",
    sourceSection: "раздел {section}",
    noSources: "Подходящие источники не найдены.",
    admin: "Управление базой знаний",
    adminTitle: "База знаний",
    adminDescription: "Загружайте проверенные файлы для ответов с цитатами.",
    password: "Пароль администратора",
    passwordPlaceholder: "Введите пароль администратора",
    signIn: "Открыть базу знаний",
    upload: "Загрузить файлы",
    chooseFiles: "Выбрать файлы",
    uploadHint: "PDF, DOCX, TXT и поддерживаемые файлы кода",
    reindex: "Переиндексировать",
    delete: "Удалить",
    filename: "Файл",
    chunks: "Фрагменты",
    uploaded: "Загружен",
    empty: "В базе знаний пока нет файлов.",
    wrongPassword: "Неверный пароль администратора.",
    notConfigured:
      "Управление базой знаний отключено. Задайте ADMIN_PASSWORD длиной не менее 8 символов и перезапустите сервер.",
    genericError: "Не удалось обновить базу знаний. Попробуйте ещё раз.",
  },
  home: {
    titleBefore: "Мы готовим маркетологов для отрасли связи, владеющих",
    titleHighlightLight: "ИИ-аналитикой",
    titleAfter: "и",
    titleHighlightDark: "промпт-инжинирингом!",
    footerText:
      "Учреждение образования «Белорусская государственная академия связи»",
    chatAlt: "Чат ИИ",
    promptsAlt: "Библиотека промптов",
    servicesAlt: "Сервисы ИИ",
  },
  prompts: {
    title: "Библиотека промптов",
    description: "Выберите готовый промпт и откройте его в чате.",
    searchPlaceholder: "Поиск промптов…",
    searchClear: "Очистить поиск промптов",
    allCategories: "Все категории",
    noResults: "По вашему запросу промпты не найдены.",
    empty: "Библиотека промптов пока пуста.",
    loadError: "Не удалось загрузить библиотеку промптов. Попробуйте ещё раз.",
    cardAriaLabel: "Использовать промпт: {title}",
    promptsCount: "доступно промптов: {count}",
  },
  nav: {
    label: "Разделы",
    chat: "Чат ИИ",
    prompts: "Библиотека промптов",
    services: "Сервисы ИИ",
  },
  services: {
    title: "Сервисы ИИ",
    description: "Полезные ИИ-сервисы и инструменты для работы и учёбы.",
    open: "Открыть {name}",
    visit: "Перейти на сайт",
    nameLabel: "Сервис",
    descriptionLabel: "Описание",
    deepseek: {
      name: "DeepSeek",
      description:
        "Поиск, анализ и обобщение информации из разных источников; работа с файлами (PDF, Word, Excel, PowerPoint, TXT); написание и редактирование текстов, переводы; программирование; персональный помощник: планирование, помощь в обучении.",
      url: "https://www.deepseek.com",
    },
    gigachat: {
      name: "GigaChat",
      description:
        "Поиск, анализ и обобщение информации; написание и редактирование текстов, переводы; персональный помощник: планирование, помощь в обучении.",
      url: "https://giga.chat",
    },
    copilot: {
      name: "Microsoft Copilot",
      description:
        "Поиск, анализ и обобщение информации; работа с файлами; написание и редактирование текстов, переводы; программирование; персональный помощник; анализ и создание изображений.",
      url: "https://copilot.microsoft.com",
    },
    qwen: {
      name: "Qwen",
      description:
        "Поиск, анализ и обобщение информации; работа с файлами; написание и редактирование текстов, переводы; программирование; персональный помощник; работа с изображениями, звуком и видео.",
      url: "https://chat.qwen.ai",
    },
    yandexgpt: {
      name: "YandexGPT",
      description:
        "Поиск, анализ и обобщение информации; написание и редактирование текстов, переводы; программирование; персональный помощник. Взаимодействие через AI-ассистента Алису.",
      url: "https://alice.yandex.ru",
    },
    chatpdf: {
      name: "ChatPDF",
      description:
        "Поиск научных публикаций, загрузка PDF-статей и ответы на вопросы по их содержанию; извлечение текста, реферирование, перевод и сравнение документов; создание и редактирование презентаций.",
      url: "https://www.chatpdf.com",
    },
    elicit: {
      name: "Elicit",
      description:
        "Поиск научных публикаций, ответы на вопросы по их содержанию, извлечение и структурирование информации, реферирование, объединение и обобщение данных из разных источников.",
      url: "https://elicit.org",
    },
    magicschool: {
      name: "Magic School",
      description:
        "Более 80 ИИ-инструментов для преподавателей и обучающихся: создание образовательного контента, планирование учебной деятельности, поддержка обучающихся, реферирование документов, переводы и пр.",
      url: "https://www.magicschool.ai",
    },
    fusionbrain: {
      name: "Fusion Brain",
      description:
        "Создание и редактирование изображений по текстовым описаниям; создание видео по текстовым описаниям.",
      url: "https://fusionbrain.ai",
    },
    leonardo: {
      name: "Leonardo.AI",
      description:
        "Создание и редактирование изображений по текстовым описаниям; создание видео по текстовым описаниям.",
      url: "https://app.leonardo.ai",
    },
    shedevrum: {
      name: "Шедеврум",
      description:
        "Создание и редактирование изображений по текстовым описаниям; создание видео по текстовым описаниям.",
      url: "https://shedevrum.ai",
    },
    freetts: {
      name: "FreeTTS",
      description: "Преобразование текста в аудиоречь.",
      url: "https://freetts.ru",
    },
    soundtype: {
      name: "SoundType AI",
      description:
        "Преобразование аудио- и видеофайлов (включая видео YouTube) в текст; редактирование и перевод транскрибированного текста, создание резюме.",
      url: "https://soundtype.ai/ru",
    },
    suno: {
      name: "Suno",
      description:
        "Создание музыкальных композиций (инструментальных или с вокалом) на основе текстовых описаний.",
      url: "https://suno.com",
    },
    ttsopenai: {
      name: "Text To Speech OpenAI",
      description:
        "Преобразование текста и файлов (PDF, Word, Excel, PowerPoint, TXT, HTML, EPUB и др.) в аудиоречь.",
      url: "https://ttsopenai.com",
    },
    huggingchat: {
      name: "Hugging Chat",
      description:
        "12 доступных ИИ-моделей (Llama, Qwen, DeepSeek, Gemma, Mistral, Phi и др.); большой набор ИИ-помощников и инструментов.",
      url: "https://huggingface.co/chat/",
    },
    merlin: {
      name: "Merlin AI",
      description:
        "Около 20 ИИ-моделей; для бесплатного применения доступны Gemini 2.5, Grok 3, GPT-4.1, DeepSeek R1/V3, Claude 3.5 Sonnet и др.",
      url: "https://www.getmerlin.in",
    },
    monica: {
      name: "Monica",
      description:
        "Около 30 ИИ-моделей (GPT-4.1 mini, Claude 3.5 Haiku, Gemini 2.5 Flash, DeepSeek V3, Llama 3.3, Qwen 3 и др.); большой набор ИИ-инструментов.",
      url: "https://monica.im/ru/home",
    },
    perplexity: {
      name: "Perplexity",
      description:
        "Для бесплатного применения доступны Sonar и R1 1776, Claude 3.7 Sonnet, GPT-4.1, o4-mini, Gemini 2.5 Pro, Grok 3.",
      url: "https://www.perplexity.ai",
    },
    youcom: {
      name: "You.com",
      description:
        "Более 20 ИИ-моделей и агентов (GPT-4o mini, Grok 2, Qwen 2.5, Gemini 2.0 Flash, Llama 4 и др.).",
      url: "https://you.com",
    },
    canva: {
      name: "Canva",
      description:
        "Создание инфографики, презентаций, плакатов, буклетов, открыток, коллажей, логотипов, баннеров, видео, сайтов и пр.",
      url: "https://www.canva.com",
    },
    clipchamp: {
      name: "Clipchamp",
      description:
        "Создание и редактирование видео, запись экрана и камеры, синтезированное озвучивание, автоматическое добавление субтитров.",
      url: "https://clipchamp.com",
    },
    flyvi: {
      name: "Flyvi",
      description:
        "Создание инфографики, презентаций, плакатов, буклетов, открыток, коллажей, логотипов, баннеров и пр.",
      url: "https://flyvi.io",
    },
    infogram: {
      name: "Infogram",
      description:
        "Создание инфографики, дашбордов, презентаций, постеров и пр.",
      url: "https://infogram.com",
    },
    preceden: {
      name: "Preceden",
      description: "Создание временных шкал.",
      url: "https://www.preceden.com",
    },
    supa: {
      name: "Supa",
      description:
        "Создание инфографики, презентаций, плакатов, буклетов, открыток, коллажей, логотипов, баннеров, видео, сайтов и пр.",
      url: "https://supa.ru",
    },
  },
  promptAdmin: {
    tab: "Промпты",
    add: "Добавить промпт",
    edit: "Редактировать промпт",
    delete: "Удалить",
    save: "Сохранить",
    cancel: "Отмена",
    titleLabel: "Название *",
    titlePlaceholder: "Например, резюме встречи",
    categoryLabel: "Категория",
    categoryPlaceholder: "Например, маркетинг",
    promptLabel: "Текст промпта *",
    promptPlaceholder: "Текст, который вставляется в поле чата",
    descriptionLabel: "Описание",
    descriptionPlaceholder: "Краткое описание для библиотеки",
    localeLabel: "Язык",
    localeAll: "Все языки",
    localeEn: "English",
    localeRu: "Русский",
    localeBe: "Беларуская",
    empty: "Промптов пока нет. Добавьте первый!",
    titleRequired: "Введите название промпта.",
    promptRequired: "Введите текст промпта.",
    categoryRequired: "Введите категорию.",
    deleteConfirmTitle: "Удалить промпт?",
    deleteConfirmDescription: "Этот промпт будет удалён из библиотеки.",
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
    edit: "Редактировать",
    delete: "Удалить",
    moveUp: "Переместить вверх",
    moveDown: "Переместить вниз",
    addSlide: "Добавить слайд",
    newSlide: "Новый слайд",
    regenerate: "Перегенерировать",
    save: "Сохранить",
    cancel: "Отмена",
    restoreDraft: "Восстановить черновик",
    draftRestored: "Доступен сохранённый черновик презентации.",
    discardDraft: "Удалить черновик",
    editor: {
      title: "Редактирование слайда",
      description: "Измените содержимое или макет слайда.",
      titleLabel: "Заголовок слайда",
      layoutLabel: "Макет",
      bulletsLabel: "Пункты",
      bulletLabel: "Пункт",
      bulletPlaceholder: "Введите короткий пункт",
      addBullet: "Добавить пункт",
      removeBullet: "Удалить пункт",
      quoteLabel: "Цитата",
      quoteAuthorLabel: "Автор",
      statsLabel: "Статистика",
      statValueLabel: "Значение статистики",
      statLabelLabel: "Подпись статистики",
      statValuePlaceholder: "Значение",
      statLabelPlaceholder: "Подпись",
      addStat: "Добавить показатель",
      removeStat: "Удалить показатель",
      imageQueryLabel: "Фраза для поиска изображения",
      imageQueryPlaceholder: "Например, современная офисная команда",
      regenerateLabel: "Указания для перегенерации",
      regeneratePlaceholder: "Например, добавьте практический пример",
      regenerateRequired: "Введите указания для перегенерации.",
      invalid: "Проверьте поля слайда и попробуйте ещё раз.",
    },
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

export const be = {
  logoAlt: "Лагатып {appName}",
  localeToggle: {
    label: "Змяніць мову",
    russian: "Русский",
    english: "English",
    belarusian: "Беларуская",
  },
  theme: {
    toggle: "Змяніць тэму",
    light: "Светлая",
    dark: "Цёмная",
    system: "Сістэмная",
  },
  ui: {
    closeToast: "Закрыць апавяшчэнне",
  },
  export: {
    exportedAt: "Экспартавана",
    user: "Вы",
    assistant: "Асістэнт",
    attachments: "Далучэнні",
    noText: "(Няма тэксту)",
  },
  sessions: {
    toggle: "Пераключыць спіс чатаў",
    label: "Чаты",
    newChat: "Новы чат",
    empty: "Чатаў пакуль няма. Пачніце новы!",
    delete: "Выдаліць",
    cancel: "Скасаваць",
    deleteConfirmTitle: "Выдаліць чат?",
    deleteConfirmDescription:
      "Гэты чат будзе незваротна выдалены з гэтага браўзера.",
    searchPlaceholder: "Пошук чатаў…",
    searchClear: "Ачысціць пошук чатаў",
    noSearchResults: "Чаты па вашым запыце не знойдзены.",
    actions: "Дзеянні з чатам",
    rename: "Перайменаваць",
    renameTitle: "Перайменаваць чат",
    renameDescription: "Выберыце назву для гэтага чата.",
    renamePlaceholder: "Назва чата",
    renameSave: "Захаваць назву",
    renameRequired: "Увядзіце назву чата.",
    copyConversation: "Скапіяваць дыялог",
    exportMarkdown: "Экспартаваць у Markdown",
    exportJson: "Экспартаваць у JSON",
  },
  chat: {
    inputLabel: "Паведамленне",
    inputPlaceholder:
      "Увядзіце паведамленне… (Enter — адправіць, Shift+Enter — новы радок)",
    inputPlaceholderMobile: "Увядзіце паведамленне…",
    send: "Адправіць паведамленне",
    stop: "Спыніць генерацыю",
    retry: "Паўтарыць",
    messagesLabel: "Паведамленні чата",
    attach: "Далучыць файлы",
    removeFile: "Выдаліць {name}",
    filesLabel: "Далучаныя файлы",
    copy: "Скапіяваць адказ",
    copied: "Скапіявана ў буфер абмену",
    copyFailed: "Не ўдалося скапіяваць у буфер абмену.",
    emptyHint: "Чым я магу вам дапамагчы?",
    errors: {
      rateLimited: "Вы адпраўляеце занадта шмат запытаў. Пачакайце крыху.",
      serviceUnavailable: "Цяпер сэрвіс ІІ недаступны.",
      timeout: "Запыт заняў занадта шмат часу. Паспрабуйце яшчэ раз.",
      serviceUnavailableRetry:
        "Цяпер сэрвіс ІІ недаступны. Паспрабуйце яшчэ раз.",
      fileTooLarge: "Файл «{name}» занадта вялікі (максімум {size} МБ).",
      tooManyFiles: "Можна далучыць не больш за {count} файлаў.",
      filesTooLarge: "Агульны памер далучаных файлаў перавышае {size} МБ.",
      unsupportedFile:
        "Файл «{name}» не падтрымліваецца. Выкарыстоўвайце PDF, DOCX, TXT або файлы з кодам (выявы не падтрымліваюцца).",
      fileReadFailed: "Не ўдалося апрацаваць файл «{name}».",
      generic: "Нешта пайшло не так. Паспрабуйце яшчэ раз.",
    },
  },
  documents: {
    toolsLabel: "Інструменты дакументаў",
    quiz: "Тэст",
    actionItems: "Пункты дзеянняў",
    letter: "Ліст",
    presentation: "Прэзентацыя",
    close: "Закрыць інструменты дакументаў",
    processing: "Працуем з дакументам…",
    error: "Не ўдалося стварыць вынік. Паспрабуйце яшчэ раз.",
    filesSource: "Выкарыстоўваюцца далучаныя файлы",
    quizView: {
      title: "Тэст па дакуменце",
      instructions: "Выберыце адказы і адкрыйце вынік, каб убачыць бал.",
      reveal: "Паказаць вынік",
      score: "Вынік: {correct} з {total}",
      correct: "Правільна",
      incorrect: "Няправільна",
      explanation: "Тлумачэнне",
      unanswered: "Спачатку адкажыце на ўсе пытанні.",
      restart: "Прайсці яшчэ раз",
    },
    actionItemsView: {
      title: "Пункты дзеянняў",
      action: "Дзеянне",
      owner: "Адказны",
      dueDate: "Тэрмін",
      priority: "Прыярытэт",
      add: "Дадаць пункт",
      remove: "Выдаліць пункт",
      copy: "Скапіяваць",
      copied: "Скапіявана",
      markdown: "Спампаваць .md",
      docx: "Спампаваць .docx",
      empty: "Пункты дзеянняў не знойдзены.",
    },
    letterView: {
      title: "Ліст",
      recipient: "Атрымальнік",
      subject: "Тэма",
      salutation: "Зварот",
      body: "Тэкст",
      closing: "Заканчэнне",
      sender: "Адпраўнік",
      copy: "Скапіяваць",
      copied: "Скапіявана",
      markdown: "Спампаваць .md",
      docx: "Спампаваць .docx",
    },
    exportError: "Не ўдалося экспартаваць дакумент. Паспрабуйце яшчэ раз.",
  },
  knowledge: {
    toggle: "База ведаў",
    enabled: "База ведаў уключана",
    disabled: "База ведаў выключана",
    tabs: {
      knowledgeBase: "База ведаў",
      prompts: "Прампты",
    },
    sources: "Крыніцы",
    sourcePage: "старонка {page}",
    sourceSection: "раздзел {section}",
    noSources: "Адпаведныя крыніцы не знойдзены.",
    admin: "Кіраванне базай ведаў",
    adminTitle: "База ведаў",
    adminDescription: "Загружайце правераныя файлы для адказаў з цытатамі.",
    password: "Пароль адміністратара",
    passwordPlaceholder: "Увядзіце пароль адміністратара",
    signIn: "Адкрыць базу ведаў",
    upload: "Загрузіць файлы",
    chooseFiles: "Выбраць файлы",
    uploadHint: "PDF, DOCX, TXT і файлы кода, што падтрымліваюцца",
    reindex: "Пераіндэксаваць",
    delete: "Выдаліць",
    filename: "Файл",
    chunks: "Фрагменты",
    uploaded: "Загружаны",
    empty: "У базе ведаў пакуль няма файлаў.",
    wrongPassword: "Няправільны пароль адміністратара.",
    notConfigured:
      "Кіраванне базай ведаў адключана. Задайце ADMIN_PASSWORD даўжынёй не менш за 8 сімвалаў і перазапусціце сервер.",
    genericError: "Не ўдалося абнавіць базу ведаў. Паспрабуйце яшчэ раз.",
  },
  home: {
    titleBefore: "Мы рыхтуем маркетолагаў для галіны сувязі, якія валодаюць",
    titleHighlightLight: "ІІ-аналітыкай",
    titleAfter: "і",
    titleHighlightDark: "прампт-інжынірынгам!",
    footerText: "Установа адукацыі «Беларуская дзяржаўная акадэмія сувязі»",
    chatAlt: "Чат ІІ",
    promptsAlt: "Бібліятэка прамптаў",
    servicesAlt: "Сэрвісы ІІ",
  },
  prompts: {
    title: "Бібліятэка прамптаў",
    description: "Абярыце гатовы прампт і адкрыйце яго ў чаце.",
    searchPlaceholder: "Пошук прамптаў…",
    searchClear: "Ачысціць пошук прамптаў",
    allCategories: "Усе катэгорыі",
    noResults: "Па вашым запыце прампты не знойдзены.",
    empty: "Бібліятэка прамптаў пакуль пустая.",
    loadError:
      "Не ўдалося загрузіць бібліятэку прамптаў. Паспрабуйце яшчэ раз.",
    cardAriaLabel: "Выкарыстаць прампт: {title}",
    promptsCount: "даступна прамптаў: {count}",
  },
  nav: {
    label: "Раздзелы",
    chat: "Чат ІІ",
    prompts: "Бібліятэка прамптаў",
    services: "Сэрвісы ІІ",
  },
  services: {
    title: "Сэрвісы ІІ",
    description: "Карысныя ІІ-сэрвісы і інструменты для працы і вучобы.",
    open: "Адкрыць {name}",
    visit: "Перайсці на сайт",
    nameLabel: "Сэрвіс",
    descriptionLabel: "Апісанне",
    deepseek: {
      name: "DeepSeek",
      description:
        "Пошук, аналіз і абагульненне інфармацыі з розных крыніц; праца з файламі (PDF, Word, Excel, PowerPoint, TXT); напісанне і рэдагаванне тэкстаў, пераклады; праграмаванне; персанальны памочнік: планаванне, дапамога ў навучанні.",
      url: "https://www.deepseek.com",
    },
    gigachat: {
      name: "GigaChat",
      description:
        "Пошук, аналіз і абагульненне інфармацыі; напісанне і рэдагаванне тэкстаў, пераклады; персанальны памочнік: планаванне, дапамога ў навучанні.",
      url: "https://giga.chat",
    },
    copilot: {
      name: "Microsoft Copilot",
      description:
        "Пошук, аналіз і абагульненне інфармацыі; праца з файламі; напісанне і рэдагаванне тэкстаў, пераклады; праграмаванне; персанальны памочнік; аналіз і стварэнне малюнкаў.",
      url: "https://copilot.microsoft.com",
    },
    qwen: {
      name: "Qwen",
      description:
        "Пошук, аналіз і абагульненне інфармацыі; праца з файламі; напісанне і рэдагаванне тэкстаў, пераклады; праграмаванне; персанальны памочнік; праца з малюнкамі, гукам і відэа.",
      url: "https://chat.qwen.ai",
    },
    yandexgpt: {
      name: "YandexGPT",
      description:
        "Пошук, аналіз і абагульненне інфармацыі; напісанне і рэдагаванне тэкстаў, пераклады; праграмаванне; персанальны памочнік. Узаемадзеянне праз AI-асістэнта Алісу.",
      url: "https://alice.yandex.ru",
    },
    chatpdf: {
      name: "ChatPDF",
      description:
        "Пошук навуковых публікацый, загрузка PDF-артыкулаў і адказы на пытанні па іх змесце; выманне тэксту, рэфераванне, пераклад і параўнанне дакументаў; стварэнне і рэдагаванне прэзентацый.",
      url: "https://www.chatpdf.com",
    },
    elicit: {
      name: "Elicit",
      description:
        "Пошук навуковых публікацый, адказы на пытанні па іх змесце, выманне і структураванне інфармацыі, рэфераванне, аб'яднанне і абагульненне даных з розных крыніц.",
      url: "https://elicit.org",
    },
    magicschool: {
      name: "Magic School",
      description:
        "Больш за 80 ІІ-інструментаў для выкладчыкаў і навучэнцаў: стварэнне адукацыйнага кантэнту, планаванне навучальнай дзейнасці, падтрымка навучэнцаў, рэфераванне дакументаў, пераклады і інш.",
      url: "https://www.magicschool.ai",
    },
    fusionbrain: {
      name: "Fusion Brain",
      description:
        "Стварэнне і рэдагаванне малюнкаў па тэкставых апісаннях; стварэнне відэа па тэкставых апісаннях.",
      url: "https://fusionbrain.ai",
    },
    leonardo: {
      name: "Leonardo.AI",
      description:
        "Стварэнне і рэдагаванне малюнкаў па тэкставых апісаннях; стварэнне відэа па тэкставых апісаннях.",
      url: "https://app.leonardo.ai",
    },
    shedevrum: {
      name: "Шедеврум",
      description:
        "Стварэнне і рэдагаванне малюнкаў па тэкставых апісаннях; стварэнне відэа па тэкставых апісаннях.",
      url: "https://shedevrum.ai",
    },
    freetts: {
      name: "FreeTTS",
      description: "Пераўтварэнне тэксту ў аўдыярэч.",
      url: "https://freetts.ru",
    },
    soundtype: {
      name: "SoundType AI",
      description:
        "Пераўтварэнне аўдыё- і відэафайлаў (у тым ліку відэа YouTube) у тэкст; рэдагаванне і пераклад транскрыбаванага тэксту, стварэнне рэзюмэ.",
      url: "https://soundtype.ai/ru",
    },
    suno: {
      name: "Suno",
      description:
        "Стварэнне музычных кампазіцый (інструментальных або з вакалам) на аснове тэкставых апісанняў.",
      url: "https://suno.com",
    },
    ttsopenai: {
      name: "Text To Speech OpenAI",
      description:
        "Пераўтварэнне тэксту і файлаў (PDF, Word, Excel, PowerPoint, TXT, HTML, EPUB і інш.) у аўдыярэч.",
      url: "https://ttsopenai.com",
    },
    huggingchat: {
      name: "Hugging Chat",
      description:
        "12 даступных ІІ-мадэляў (Llama, Qwen, DeepSeek, Gemma, Mistral, Phi і інш.); вялікі набор ІІ-памочнікаў і інструментаў.",
      url: "https://huggingface.co/chat/",
    },
    merlin: {
      name: "Merlin AI",
      description:
        "Каля 20 ІІ-мадэляў; для бясплатнага выкарыстання даступныя Gemini 2.5, Grok 3, GPT-4.1, DeepSeek R1/V3, Claude 3.5 Sonnet і інш.",
      url: "https://www.getmerlin.in",
    },
    monica: {
      name: "Monica",
      description:
        "Каля 30 ІІ-мадэляў (GPT-4.1 mini, Claude 3.5 Haiku, Gemini 2.5 Flash, DeepSeek V3, Llama 3.3, Qwen 3 і інш.); вялікі набор ІІ-інструментаў.",
      url: "https://monica.im/ru/home",
    },
    perplexity: {
      name: "Perplexity",
      description:
        "Для бясплатнага выкарыстання даступныя Sonar і R1 1776, Claude 3.7 Sonnet, GPT-4.1, o4-mini, Gemini 2.5 Pro, Grok 3.",
      url: "https://www.perplexity.ai",
    },
    youcom: {
      name: "You.com",
      description:
        "Больш за 20 ІІ-мадэляў і агентаў (GPT-4o mini, Grok 2, Qwen 2.5, Gemini 2.0 Flash, Llama 4 і інш.).",
      url: "https://you.com",
    },
    canva: {
      name: "Canva",
      description:
        "Стварэнне інфаграфікі, прэзентацый, плакатаў, буклетаў, паштовак, калажаў, лагатыпаў, банэраў, відэа, сайтаў і інш.",
      url: "https://www.canva.com",
    },
    clipchamp: {
      name: "Clipchamp",
      description:
        "Стварэнне і рэдагаванне відэа, запіс экрана і камеры, сінтэзаванае азвучванне, аўтаматычныя субцітры.",
      url: "https://clipchamp.com",
    },
    flyvi: {
      name: "Flyvi",
      description:
        "Стварэнне інфаграфікі, прэзентацый, плакатаў, буклетаў, паштовак, калажаў, лагатыпаў, банэраў і інш.",
      url: "https://flyvi.io",
    },
    infogram: {
      name: "Infogram",
      description:
        "Стварэнне інфаграфікі, дашбордаў, прэзентацый, постэраў і інш.",
      url: "https://infogram.com",
    },
    preceden: {
      name: "Preceden",
      description: "Стварэнне часавых шкал.",
      url: "https://www.preceden.com",
    },
    supa: {
      name: "Supa",
      description:
        "Стварэнне інфаграфікі, прэзентацый, плакатаў, буклетаў, паштовак, калажаў, лагатыпаў, банэраў, відэа, сайтаў і інш.",
      url: "https://supa.ru",
    },
  },
  promptAdmin: {
    tab: "Прампты",
    add: "Дадаць прампт",
    edit: "Рэдагаваць прампт",
    delete: "Выдаліць",
    save: "Захаваць",
    cancel: "Скасаваць",
    titleLabel: "Назва *",
    titlePlaceholder: "Напрыклад, рэзюмэ сустрэчы",
    categoryLabel: "Катэгорыя",
    categoryPlaceholder: "Напрыклад, маркетынг",
    promptLabel: "Тэкст прампта *",
    promptPlaceholder: "Тэкст, які ўстаўляецца ў поле чата",
    descriptionLabel: "Апісанне",
    descriptionPlaceholder: "Кароткае апісанне для бібліятэкі",
    localeLabel: "Мова",
    localeAll: "Усе мовы",
    localeEn: "English",
    localeRu: "Русский",
    localeBe: "Беларуская",
    empty: "Прамптаў пакуль няма. Дадайце першы!",
    titleRequired: "Увядзіце назву прампта.",
    promptRequired: "Увядзіце тэкст прампта.",
    categoryRequired: "Увядзіце катэгорыю.",
    deleteConfirmTitle: "Выдаліць прампт?",
    deleteConfirmDescription: "Гэты прампт будзе выдалены з бібліятэкі.",
  },
  presets: {
    ariaLabel: "Гатовыя запыты",
    toggle: "Запыты",
    summarize: {
      label: "Зрабіць рэзюмэ",
      prompt: "Калі ласка, сцісла і зразумела рэзюмайце наступны тэкст:\n\n",
      description: "Скараціце любы тэкст да асноўных пунктаў",
    },
    meetingNotes: {
      label: "Нататкі сустрэчы",
      prompt:
        "Пераўтварыце наступныя нататкі ў структураваны пратакол сустрэчы з парадкам дня, рашэннямі і пунктамі дзеянняў:\n\n",
      description: "Структуруйце парадак дня, рашэнні і пункты дзеянняў",
    },
    explain: {
      label: "Растлумачыць проста",
      prompt: "Растлумачце наступную тэму простымі словамі:\n\n",
      description: "Растлумачце любую тэму простай мовай",
    },
    presentationOutline: {
      label: "План прэзентацыі",
      prompt:
        "Стварыце план прэзентацыі па наступнай тэме. Уключыце загалоўкі слайдаў і асноўныя пункты:\n\n",
      description: "План слайдаў і асноўных пунктаў для выступлення",
    },
  },
  slides: {
    trigger: "Стварыць PowerPoint",
    title: "Стварыць PowerPoint",
    description:
      "Апішыце тэму, і мы падрыхтуем поўны набор слайдаў з дапамогай ІІ, пасля чаго вы зможаце праглядзець і спампаваць яго ў фармаце .pptx.",
    topicLabel: "Тэма *",
    topicPlaceholder: "Напрыклад, штучны інтэлект у адукацыі",
    audienceLabel: "Аўдыторыя",
    audiencePlaceholder: "Напрыклад, студэнты БДАС",
    slideCountLabel: "Колькасць слайдаў",
    instructionsLabel: "Дадатковыя ўказанні",
    instructionsPlaceholder:
      "Напрыклад, зрабіце матэрыял практычным і з прыкладамі",
    themeLabel: "Стыль",
    themes: {
      "modern-dark": "Сучасны цёмны",
      "modern-light": "Сучасны светлы",
      "official-dark": "Афіцыйны цёмны",
      "official-light": "Афіцыйны светлы",
      vibrant: "Яркі",
    },
    validation: {
      topicMin: "Тэма павінна змяшчаць не менш за 3 сімвалы.",
      topicMax: "Тэма павінна змяшчаць не больш за 500 сімвалаў.",
      slideCount: "Колькасць слайдаў павінна быць цэлым лікам ад 3 да 20.",
    },
    genericError: "Нешта пайшло не так. Паспрабуйце яшчэ раз.",
    downloadError: "Не ўдалося спампаваць прэзентацыю. Паспрабуйце яшчэ раз.",
    generateAgain: "Стварыць зноў",
    download: "Спампаваць PowerPoint",
    generating: "Генерацыя слайдаў…",
    generate: "Стварыць слайды",
    edit: "Рэдагаваць",
    delete: "Выдаліць",
    moveUp: "Перамясціць уверх",
    moveDown: "Перамясціць уніз",
    addSlide: "Дадаць слайд",
    newSlide: "Новы слайд",
    regenerate: "Перагенераваць",
    save: "Захаваць",
    cancel: "Скасаваць",
    restoreDraft: "Аднавіць чарнавік",
    draftRestored: "Даступны захаваны чарнавік прэзентацыі.",
    discardDraft: "Выдаліць чарнавік",
    editor: {
      title: "Рэдагаванне слайда",
      description: "Змяніце змест або макет слайда.",
      titleLabel: "Загаловак слайда",
      layoutLabel: "Макет",
      bulletsLabel: "Пункты",
      bulletLabel: "Пункт",
      bulletPlaceholder: "Увядзіце кароткі пункт",
      addBullet: "Дадаць пункт",
      removeBullet: "Выдаліць пункт",
      quoteLabel: "Цытата",
      quoteAuthorLabel: "Аўтар",
      statsLabel: "Статыстыка",
      statValueLabel: "Значэнне статыстыкі",
      statLabelLabel: "Подпіс статыстыкі",
      statValuePlaceholder: "Значэнне",
      statLabelPlaceholder: "Подпіс",
      addStat: "Дадаць паказчык",
      removeStat: "Выдаліць паказчык",
      imageQueryLabel: "Фраза для пошуку выявы",
      imageQueryPlaceholder: "Напрыклад, сучасная офісная каманда",
      regenerateLabel: "Указанні для перагенерацыі",
      regeneratePlaceholder: "Напрыклад, дадайце практычны прыклад",
      regenerateRequired: "Увядзіце ўказанні для перагенерацыі.",
      invalid: "Праверце палі слайда і паспрабуйце яшчэ раз.",
    },
    errors: {
      rateLimited: "Вы адпраўляеце занадта шмат запытаў. Пачакайце крыху.",
      serviceUnavailable: "Цяпер сэрвіс ІІ недаступны.",
      timeout: "Запыт заняў занадта шмат часу. Паспрабуйце яшчэ раз.",
      serviceUnavailableRetry:
        "Цяпер сэрвіс ІІ недаступны. Паспрабуйце яшчэ раз.",
      pptxFailed: "Не ўдалося стварыць файл PowerPoint. Паспрабуйце яшчэ раз.",
      badRequest: "Праверце ўведзеныя даныя і паспрабуйце яшчэ раз.",
      generic: "Нешта пайшло не так. Паспрабуйце яшчэ раз.",
    },
    preview: {
      slidesGenerated: [
        "Створаны {count} слайд",
        "Створаны {count} слайды",
        "Створана {count} слайдаў",
      ],
      layouts: {
        title: "Тытульны",
        section: "Раздзел",
        content: "Змест",
        "two-column": "Дзве калонкі",
        quote: "Цытата",
        image: "Выява",
        stats: "Статыстыка",
      },
    },
  },
  errorPage: {
    title: "Нешта пайшло не так",
    description: "Адбылася непрадбачаная памылка. Паспрабуйце яшчэ раз.",
    retry: "Паспрабаваць зноў",
  },
  notFound: {
    title: "Старонка не знойдзена",
    description: "Старонка, якую вы шукаеце, не існуе.",
    home: "На галоўную",
  },
};

export type Dictionary = typeof en;

export const dictionaries: Record<Locale, Dictionary> = { en, ru, be };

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
  if (locale === "ru" || locale === "be") {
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
