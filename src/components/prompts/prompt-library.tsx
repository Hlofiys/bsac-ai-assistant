"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { BookMarked, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { PromptEntry } from "@/lib/prompts/types";

function buildPromptUrl(prompt: string): string {
  return `/chat?prompt=${encodeURIComponent(prompt)}&t=${Date.now()}`;
}

type PromptLibraryProps = {
  initialPrompts: PromptEntry[];
};

export function PromptLibrary({ initialPrompts }: PromptLibraryProps) {
  const { dict, locale } = useLocale();
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string | null>(null);

  const prompts = React.useMemo(
    () =>
      initialPrompts.filter(
        (prompt) => !prompt.locale || prompt.locale === locale,
      ),
    [initialPrompts, locale],
  );

  const categories = React.useMemo(
    () =>
      [...new Set(prompts.map((prompt) => prompt.category))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [prompts],
  );

  const visiblePrompts = React.useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return prompts.filter((prompt) => {
      if (category && prompt.category !== category) return false;
      if (!normalizedQuery) return true;
      return [
        prompt.title,
        prompt.prompt,
        prompt.description ?? "",
        prompt.category,
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    });
  }, [prompts, query, category]);

  function handleUsePrompt(prompt: PromptEntry) {
    router.push(buildPromptUrl(prompt.prompt));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 text-primary rounded-xl p-2">
          <BookMarked className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            {dict.prompts.title}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {dict.prompts.description}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dict.prompts.searchPlaceholder}
            aria-label={dict.prompts.searchPlaceholder}
            className="pl-9 pr-9"
          />
          {query ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={dict.prompts.searchClear}
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-1 size-7 -translate-y-1/2"
            >
              <X className="size-3.5" aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        {categories.length > 0 ? (
          <div className="flex flex-wrap gap-2" aria-label={dict.prompts.title}>
            <Badge
              variant={category === null ? "secondary" : "outline"}
              role="button"
              tabIndex={0}
              aria-pressed={category === null}
              onClick={() => setCategory(null)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setCategory(null);
                }
              }}
              className="hover:bg-secondary/70 cursor-pointer transition-colors"
            >
              {dict.prompts.allCategories}
            </Badge>
            {categories.map((item) => (
              <Badge
                key={item}
                variant={category === item ? "secondary" : "outline"}
                role="button"
                tabIndex={0}
                aria-pressed={category === item}
                onClick={() => setCategory(category === item ? null : item)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setCategory(category === item ? null : item);
                  }
                }}
                className="hover:bg-secondary/70 cursor-pointer transition-colors"
              >
                {item}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      {visiblePrompts.length === 0 ? (
        <p className="text-muted-foreground px-4 py-10 text-center text-sm">
          {query || category ? dict.prompts.noResults : dict.prompts.empty}
        </p>
      ) : (
        <div className="space-y-3" data-testid="prompt-library-list">
          <p className="text-muted-foreground text-xs">
            {interpolate(dict.prompts.promptsCount, {
              count: visiblePrompts.length,
            })}
          </p>
          <ul className="space-y-3">
            {visiblePrompts.map((prompt) => (
              <li key={prompt.id}>
                <Card
                  role="button"
                  tabIndex={0}
                  aria-label={interpolate(dict.prompts.cardAriaLabel, {
                    title: prompt.title,
                  })}
                  onClick={() => handleUsePrompt(prompt)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      handleUsePrompt(prompt);
                    }
                  }}
                  className="hover:bg-muted/50 focus-visible:ring-ring cursor-pointer transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <CardHeader className="flex-row items-start justify-between gap-3">
                    <div className="min-w-0">
                      <CardTitle>{prompt.title}</CardTitle>
                      {prompt.description ? (
                        <CardDescription>{prompt.description}</CardDescription>
                      ) : null}
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {prompt.category}
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-2 text-sm whitespace-pre-line">
                      {prompt.prompt}
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}