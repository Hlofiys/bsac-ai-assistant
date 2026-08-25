"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, MessageSquareText, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale-provider";

export function PageNav() {
  const { dict } = useLocale();
  const pathname = usePathname();

  const items = [
    { href: "/chat", label: dict.nav.chat, icon: MessageSquareText },
    { href: "/prompts", label: dict.nav.prompts, icon: BookMarked },
    { href: "/services", label: dict.nav.services, icon: Sparkles },
  ];

  return (
    <nav aria-label={dict.nav.label} className="border-b">
      <div className="mx-auto flex w-full max-w-4xl items-center gap-1 px-4 py-1.5 sm:justify-center">
        {items.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none ${
                isActive
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}