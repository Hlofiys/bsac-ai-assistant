"use client";

import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocale } from "@/lib/i18n/locale-provider";

export function LocaleToggle() {
  const { locale, setLocale, dict } = useLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
        <Languages className="size-4" aria-hidden="true" />
        <span className="sr-only">{dict.localeToggle.label}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLocale("ru")}>
          <span className={locale === "ru" ? "font-semibold" : undefined}>
            {dict.localeToggle.russian}
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale("en")}>
          <span className={locale === "en" ? "font-semibold" : undefined}>
            {dict.localeToggle.english}
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale("be")}>
          <span className={locale === "be" ? "font-semibold" : undefined}>
            {dict.localeToggle.belarusian}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
