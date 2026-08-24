import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/dictionaries";

export type Branding = {
  appName: string;
  shortDescription: string;
  logoSrc: string;
  footerText: string;
  slideWatermark: string;
  primaryColor: string;
  accentColor: string;
};

const ru: Branding = {
  appName: "ИИ-ассистент БГАС",
  shortDescription: "Внутренний ИИ-ассистент и генератор презентаций",
  logoSrc: "/logo.svg",
  footerText: "Разработано в БГАС",
  slideWatermark: "БГАС — Академия связи",
  primaryColor: "#0F5C9E",
  accentColor: "#2563eb",
};

const en: Branding = {
  ...ru,
  appName: "BSAC AI Assistant",
  shortDescription: "Internal AI assistant and slide generator",
  footerText: "Developed by BSAC",
};

const be: Branding = {
  ...ru,
  appName: "ІІ-асістэнт БДАС",
  shortDescription: "Унутраны ІІ-асістэнт і генератар прэзентацый",
  footerText: "Распрацавана ў БДАС",
  slideWatermark: "БДАС — Акадэмія сувязі",
};

export function getBranding(locale: Locale = DEFAULT_LOCALE): Branding {
  const base = locale === "en" ? en : locale === "be" ? be : ru;
  const appName = process.env.APP_NAME?.trim();
  const shortDescription = process.env.APP_SHORT_DESCRIPTION?.trim();

  return {
    ...base,
    appName: appName || base.appName,
    shortDescription: shortDescription || base.shortDescription,
  };
}

/**
 * Environment overrides for use on the server only. Client components must
 * receive these as props so that server and client renders stay in sync.
 */
export function getEnvOverrides(): {
  appName: string | null;
  shortDescription: string | null;
} {
  return {
    appName: process.env.APP_NAME?.trim() || null,
    shortDescription: process.env.APP_SHORT_DESCRIPTION?.trim() || null,
  };
}
