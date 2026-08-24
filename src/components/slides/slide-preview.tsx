"use client";

import Image from "next/image";
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDeckTheme } from "@/lib/deck-themes";
import { plural } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { PptxDeck, PptxSlide } from "@/lib/validation/slides-schema";
import { cn } from "@/lib/utils";

type SlidePreviewProps = {
  deck: PptxDeck;
  activeIndex?: number | null;
  onEdit?: (index: number) => void;
  onMove?: (index: number, direction: "up" | "down") => void;
  onDelete?: (index: number) => void;
  onAdd?: () => void;
  canAdd?: boolean;
};

export function SlidePreview({
  deck,
  activeIndex = null,
  onEdit,
  onMove,
  onDelete,
  onAdd,
  canAdd = true,
}: SlidePreviewProps) {
  const { locale, dict } = useLocale();
  const theme = getDeckTheme(deck.theme);

  return (
    <div className="space-y-3" data-testid="slide-preview">
      <div
        className="rounded-lg border px-4 py-5"
        style={{
          backgroundColor: `#${theme.titleBg ?? theme.bg}`,
          color: `#${theme.titleBg ? (theme.titleFg ?? "ffffff") : theme.text}`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">{deck.title}</h3>
            <p className="mt-1 text-sm opacity-80">
              {plural(
                locale,
                deck.slides.length,
                dict.slides.preview.slidesGenerated,
              )}
            </p>
          </div>
          {onAdd ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={onAdd}
              disabled={!canAdd}
            >
              <Plus aria-hidden="true" />
              {dict.slides.addSlide}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {deck.slides.map((slide, index) => (
          <SlideCard
            key={index}
            slide={slide}
            index={index}
            theme={theme}
            active={activeIndex === index}
            slideCount={deck.slides.length}
            canDelete={deck.slides.length > 1}
            onEdit={onEdit}
            onMove={onMove}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

function SlideCard({
  slide,
  index,
  theme,
  active,
  slideCount,
  canDelete,
  onEdit,
  onMove,
  onDelete,
}: {
  slide: PptxSlide;
  index: number;
  theme: ReturnType<typeof getDeckTheme>;
  active: boolean;
  slideCount: number;
  canDelete: boolean;
  onEdit?: (index: number) => void;
  onMove?: (index: number, direction: "up" | "down") => void;
  onDelete?: (index: number) => void;
}) {
  const accent = accentFor(theme, index);
  const number = String(index + 1).padStart(2, "0");
  const { dict } = useLocale();
  const layoutLabel = dict.slides.preview.layouts[slide.layout] ?? slide.layout;

  return (
    <div
      data-testid="slide-card"
      data-active={active ? "true" : "false"}
      className={cn(
        "relative overflow-hidden rounded-lg border border-white/10 p-4 transition-shadow",
        active && "ring-primary ring-offset-background ring-2 ring-offset-2",
      )}
      style={{ backgroundColor: `#${theme.bg}`, color: `#${theme.text}` }}
    >
      {theme.deco ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full"
            style={{ backgroundColor: accent, opacity: 0.12 }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-8 h-28 w-28 rounded-full"
            style={{ backgroundColor: accent, opacity: 0.08 }}
          />
        </>
      ) : null}

      <div className="relative">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold tracking-widest uppercase"
            style={{ color: theme.muted }}
          >
            {number} — {layoutLabel}
          </span>
          <div className="flex items-center gap-0.5">
            {onEdit ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => onEdit(index)}
                aria-label={`${dict.slides.edit}: ${slide.title}`}
                className="text-current hover:bg-white/10"
              >
                <Pencil aria-hidden="true" />
              </Button>
            ) : null}
            {onMove ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => onMove(index, "up")}
                  disabled={index === 0}
                  aria-label={`${dict.slides.moveUp}: ${slide.title}`}
                  className="text-current hover:bg-white/10"
                >
                  <ChevronUp aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => onMove(index, "down")}
                  disabled={index >= slideCount - 1}
                  aria-label={`${dict.slides.moveDown}: ${slide.title}`}
                  className="text-current hover:bg-white/10"
                >
                  <ChevronDown aria-hidden="true" />
                </Button>
              </>
            ) : null}
            {onDelete ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => onDelete(index)}
                disabled={!canDelete}
                aria-label={`${dict.slides.delete}: ${slide.title}`}
                className="text-current hover:bg-white/10"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>

        {slide.layout === "title" || slide.layout === "section" ? (
          <div
            className="flex min-h-[88px] flex-col items-center justify-center gap-1.5 text-center"
            style={{ color: theme.text }}
          >
            {slide.layout === "section" ? (
              <span
                className="pointer-events-none absolute -top-1 right-2 text-6xl leading-none font-bold"
                style={{ color: accent, opacity: 0.35 }}
                aria-hidden="true"
              >
                {number}
              </span>
            ) : null}
            <h4 className="max-w-full truncate text-sm font-bold">
              {slide.title}
            </h4>
            {slide.layout === "section" ? (
              <span
                className="h-0.5 w-8 rounded-full"
                style={{ backgroundColor: accent }}
                aria-hidden="true"
              />
            ) : (
              <span className="text-xs" style={{ color: theme.muted }}>
                {slide.bullets[0] ?? layoutLabel}
              </span>
            )}
          </div>
        ) : slide.layout === "quote" ? (
          <div className="flex min-h-[88px] flex-col justify-center">
            <span
              className="text-4xl leading-none font-bold"
              style={{ color: accent }}
              aria-hidden="true"
            >
              “
            </span>
            <blockquote
              className="-mt-1 pl-5 text-sm leading-snug italic"
              style={{ color: theme.body }}
            >
              {slide.quote ?? slide.bullets[0]}
              {slide.quoteAuthor ? (
                <span
                  className="mt-1 block text-xs not-italic"
                  style={{ color: accent }}
                >
                  {slide.quoteAuthor}
                </span>
              ) : null}
            </blockquote>
          </div>
        ) : slide.layout === "stats" && slide.stats?.length ? (
          <div className="grid min-h-[88px] grid-cols-2 gap-2 sm:grid-cols-4">
            {slide.stats.map((stat, statIndex) => (
              <div
                key={statIndex}
                className="flex flex-col items-center justify-center rounded-md border px-2 py-2 text-center"
                style={{
                  backgroundColor: `${accent}14`,
                  borderColor: `${accent}55`,
                }}
              >
                <span className="text-sm font-bold" style={{ color: accent }}>
                  {stat.value}
                </span>
                <span
                  className="mt-0.5 text-[10px] leading-tight"
                  style={{ color: theme.muted }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        ) : slide.layout === "two-column" ? (
          <div className="grid min-h-[88px] grid-cols-2 gap-2">
            <Column
              bullets={slide.bullets.slice(
                0,
                Math.ceil(slide.bullets.length / 2),
              )}
              accent={accent}
              theme={theme}
            />
            <Column
              bullets={slide.bullets.slice(Math.ceil(slide.bullets.length / 2))}
              accent={accent}
              theme={theme}
            />
          </div>
        ) : slide.layout === "image" && slide.image ? (
          <div className="flex min-h-[88px] items-start justify-between gap-3">
            <div className="min-w-0">
              <BulletList
                bullets={slide.bullets}
                accent={accent}
                theme={theme}
                compact
              />
            </div>
            <div className="relative shrink-0">
              <div
                className="absolute -inset-0.5 rounded-lg"
                style={{ backgroundColor: accent, opacity: 0.35 }}
                aria-hidden="true"
              />
              <Image
                src={slide.image.url}
                alt={slide.image.caption ?? slide.title}
                width={128}
                height={96}
                loading="lazy"
                className="relative aspect-[4/3] w-28 rounded-lg object-cover"
              />
            </div>
          </div>
        ) : (
          <div className="min-h-[88px]">
            <h4
              className="mb-1.5 max-w-full truncate text-sm font-bold"
              style={{ color: theme.text }}
            >
              {slide.title}
            </h4>
            <BulletList bullets={slide.bullets} accent={accent} theme={theme} />
          </div>
        )}
      </div>
    </div>
  );
}

function Column({
  bullets,
  accent,
  theme,
}: {
  bullets: string[];
  accent: string;
  theme: ReturnType<typeof getDeckTheme>;
}) {
  return (
    <div
      className="min-h-[88px] rounded-md p-2"
      style={{ backgroundColor: `#${theme.panel}` }}
    >
      <span
        className="mb-1 block h-0.5 w-5 rounded-full"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
      <BulletList bullets={bullets} accent={accent} theme={theme} compact />
    </div>
  );
}

function BulletList({
  bullets,
  accent,
  theme,
  compact = false,
}: {
  bullets: string[];
  accent: string;
  theme: ReturnType<typeof getDeckTheme>;
  compact?: boolean;
}) {
  return (
    <ul className="space-y-1">
      {bullets.map((bullet, bulletIndex) => (
        <li
          key={bulletIndex}
          className={`flex items-start gap-1.5 leading-snug ${
            compact ? "text-[11px]" : "text-xs"
          }`}
          style={{ color: theme.body }}
        >
          <span
            className="mt-0.5 shrink-0 leading-none font-bold"
            style={{ color: accent }}
            aria-hidden="true"
          >
            ▸
          </span>
          <span>{bullet}</span>
        </li>
      ))}
    </ul>
  );
}

function accentFor(
  theme: ReturnType<typeof getDeckTheme>,
  index: number,
): string {
  return `#${theme.accents[index % theme.accents.length] ?? theme.accents[0] ?? "2563eb"}`;
}
