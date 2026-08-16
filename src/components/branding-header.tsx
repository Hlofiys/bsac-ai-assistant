"use client";

import { PanelLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { LocaleToggle } from "@/components/locale-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { getBranding } from "@/lib/branding";
import { useLocale } from "@/lib/i18n/locale-provider";

type BrandingHeaderProps = {
  envAppName?: string | null;
  envShortDescription?: string | null;
  onToggleSessions?: () => void;
  sessionsOpen?: boolean;
};

export function BrandingHeader({
  envAppName,
  envShortDescription,
  onToggleSessions,
  sessionsOpen = false,
}: BrandingHeaderProps = {}) {
  const { dict, locale } = useLocale();
  const branded = getBranding(locale);
  const appName = envAppName ?? branded.appName;
  const shortDescription = envShortDescription ?? branded.shortDescription;
  const logoSrc = branded.logoSrc;

  return (
    <header className="bg-background relative border-b">
      <div className="mx-auto flex h-16 w-full max-w-4xl items-center gap-3 px-4">
        {onToggleSessions ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSessions}
            aria-label={dict.sessions.toggle}
            aria-expanded={sessionsOpen}
            className="relative z-[60] -ml-2 shrink-0"
          >
            <PanelLeft aria-hidden="true" />
          </Button>
        ) : null}

        <BrandLogo appName={appName} logoSrc={logoSrc} />

        <div className="min-w-0 flex-1">
          <h1 className="text-foreground truncate text-base font-semibold tracking-tight">
            {appName}
          </h1>
          {shortDescription ? (
            <p className="text-muted-foreground hidden truncate text-xs sm:block">
              {shortDescription}
            </p>
          ) : null}
        </div>

        <LocaleToggle />
        <ThemeToggle />
      </div>
    </header>
  );
}
