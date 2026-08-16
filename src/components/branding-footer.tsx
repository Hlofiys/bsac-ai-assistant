"use client";

import { getBranding } from "@/lib/branding";
import { useLocale } from "@/lib/i18n/locale-provider";

export function BrandingFooter() {
  const { locale } = useLocale();
  const { footerText } = getBranding(locale);

  return <p className="text-muted-foreground text-xs">{footerText}</p>;
}
