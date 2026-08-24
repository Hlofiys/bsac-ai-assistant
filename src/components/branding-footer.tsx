"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import { getBranding } from "@/lib/branding";
import { useLocale } from "@/lib/i18n/locale-provider";

export function BrandingFooter() {
  const { dict, locale } = useLocale();
  const { footerText } = getBranding(locale);

  return (
    <div className="flex items-center gap-2">
      <p className="text-muted-foreground text-xs">{footerText}</p>
      <Link
        href="/admin/knowledge"
        aria-label={dict.knowledge.admin}
        title={dict.knowledge.admin}
        className="text-muted-foreground hover:text-foreground rounded p-1 transition-colors"
      >
        <Shield className="size-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
