"use client";

import * as React from "react";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/lib/i18n/locale-provider";
import {
  pptxSlideSchema,
  type PptxSlide,
  type SlideLayout,
} from "@/lib/validation/slides-schema";

const SLIDE_LAYOUTS: SlideLayout[] = [
  "title",
  "section",
  "content",
  "two-column",
  "quote",
  "image",
  "stats",
];

function cloneSlide(slide: PptxSlide): PptxSlide {
  return {
    ...slide,
    bullets: [...slide.bullets],
    ...(slide.stats ? { stats: slide.stats.map((stat) => ({ ...stat })) } : {}),
  };
}

type SlideEditorProps = {
  slide: PptxSlide;
  onSave: (slide: PptxSlide) => void;
  onCancel: () => void;
  onRegenerate?: (instruction: string) => Promise<void>;
  isRegenerating?: boolean;
};

export function SlideEditor({
  slide,
  onSave,
  onCancel,
  onRegenerate,
  isRegenerating = false,
}: SlideEditorProps) {
  const { dict } = useLocale();
  const [values, setValues] = React.useState<PptxSlide>(() =>
    cloneSlide(slide),
  );
  const [instruction, setInstruction] = React.useState("");
  const [validationError, setValidationError] = React.useState<string | null>(
    null,
  );

  function updateValues(update: Partial<PptxSlide>) {
    setValues((current) => ({ ...current, ...update }));
    setValidationError(null);
  }

  function handleLayoutChange(layout: SlideLayout) {
    setValues((current) => ({
      ...current,
      layout,
      ...(layout === "quote" && !current.quote?.trim()
        ? { quote: current.bullets[0] ?? "" }
        : {}),
      ...(layout === "stats" && !current.stats?.length
        ? { stats: [{ value: "", label: "" }] }
        : {}),
    }));
    setValidationError(null);
  }

  function handleBulletChange(index: number, value: string) {
    setValues((current) => ({
      ...current,
      bullets: current.bullets.map((bullet, bulletIndex) =>
        bulletIndex === index ? value : bullet,
      ),
    }));
    setValidationError(null);
  }

  function addBullet() {
    if (values.bullets.length >= 12) return;
    updateValues({ bullets: [...values.bullets, ""] });
  }

  function removeBullet(index: number) {
    updateValues({
      bullets: values.bullets.filter((_, bulletIndex) => bulletIndex !== index),
    });
  }

  function updateStat(index: number, field: "value" | "label", value: string) {
    updateValues({
      stats: (values.stats ?? []).map((stat, statIndex) =>
        statIndex === index ? { ...stat, [field]: value } : stat,
      ),
    });
  }

  function addStat() {
    if ((values.stats?.length ?? 0) >= 4) return;
    updateValues({
      stats: [...(values.stats ?? []), { value: "", label: "" }],
    });
  }

  function removeStat(index: number) {
    const stats = (values.stats ?? []).filter(
      (_, statIndex) => statIndex !== index,
    );
    updateValues({
      stats: stats.length > 0 ? stats : [{ value: "", label: "" }],
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = pptxSlideSchema.safeParse(values);
    if (!parsed.success) {
      setValidationError(dict.slides.editor.invalid);
      return;
    }
    onSave(parsed.data);
  }

  async function handleRegenerate() {
    const nextInstruction = instruction.trim();
    if (!nextInstruction || !onRegenerate) {
      setValidationError(dict.slides.editor.regenerateRequired);
      return;
    }

    setValidationError(null);
    await onRegenerate(nextInstruction);
  }

  return (
    <form
      className="bg-muted/30 space-y-4 rounded-xl border p-4"
      onSubmit={handleSubmit}
      data-testid="slide-editor"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-sm font-semibold">
            {dict.slides.editor.title}
          </h3>
          <p className="text-muted-foreground mt-1 text-xs">
            {dict.slides.editor.description}
          </p>
        </div>
        <span className="text-muted-foreground text-xs">
          {dict.slides.preview.layouts[values.layout]}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="slide-editor-title">
            {dict.slides.editor.titleLabel}
          </Label>
          <Input
            id="slide-editor-title"
            value={values.title}
            onChange={(event) => updateValues({ title: event.target.value })}
            maxLength={140}
            required
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="slide-editor-layout">
            {dict.slides.editor.layoutLabel}
          </Label>
          <select
            id="slide-editor-layout"
            value={values.layout}
            onChange={(event) =>
              handleLayoutChange(event.target.value as SlideLayout)
            }
            className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:ring-3"
          >
            {SLIDE_LAYOUTS.map((layout) => (
              <option key={layout} value={layout}>
                {dict.slides.preview.layouts[layout]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label>{dict.slides.editor.bulletsLabel}</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addBullet}
            disabled={values.bullets.length >= 12}
          >
            <Plus aria-hidden="true" />
            {dict.slides.editor.addBullet}
          </Button>
        </div>
        <div className="space-y-2">
          {values.bullets.map((bullet, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={bullet}
                onChange={(event) =>
                  handleBulletChange(index, event.target.value)
                }
                placeholder={dict.slides.editor.bulletPlaceholder}
                maxLength={400}
                aria-label={`${dict.slides.editor.bulletLabel} ${index + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => removeBullet(index)}
                aria-label={`${dict.slides.editor.removeBullet} ${index + 1}`}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {values.layout === "quote" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="slide-editor-quote">
              {dict.slides.editor.quoteLabel}
            </Label>
            <Textarea
              id="slide-editor-quote"
              value={values.quote ?? ""}
              onChange={(event) => updateValues({ quote: event.target.value })}
              maxLength={600}
              rows={3}
              required
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="slide-editor-author">
              {dict.slides.editor.quoteAuthorLabel}
            </Label>
            <Input
              id="slide-editor-author"
              value={values.quoteAuthor ?? ""}
              onChange={(event) =>
                updateValues({ quoteAuthor: event.target.value })
              }
              maxLength={120}
            />
          </div>
        </div>
      ) : null}

      {values.layout === "stats" ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label>{dict.slides.editor.statsLabel}</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={addStat}
              disabled={(values.stats?.length ?? 0) >= 4}
            >
              <Plus aria-hidden="true" />
              {dict.slides.editor.addStat}
            </Button>
          </div>
          <div className="space-y-2">
            {(values.stats ?? []).map((stat, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={stat.value}
                  onChange={(event) =>
                    updateStat(index, "value", event.target.value)
                  }
                  placeholder={dict.slides.editor.statValuePlaceholder}
                  maxLength={40}
                  aria-label={`${dict.slides.editor.statValueLabel} ${index + 1}`}
                />
                <Input
                  value={stat.label}
                  onChange={(event) =>
                    updateStat(index, "label", event.target.value)
                  }
                  placeholder={dict.slides.editor.statLabelPlaceholder}
                  maxLength={80}
                  aria-label={`${dict.slides.editor.statLabelLabel} ${index + 1}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeStat(index)}
                  aria-label={`${dict.slides.editor.removeStat} ${index + 1}`}
                  disabled={(values.stats?.length ?? 0) <= 1}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {values.layout === "image" || values.layout === "section" ? (
        <div className="space-y-2">
          <Label htmlFor="slide-editor-image-query">
            {dict.slides.editor.imageQueryLabel}
          </Label>
          <Input
            id="slide-editor-image-query"
            value={values.imageQuery ?? ""}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                imageQuery: event.target.value,
                image:
                  event.target.value === current.imageQuery
                    ? current.image
                    : undefined,
              }))
            }
            placeholder={dict.slides.editor.imageQueryPlaceholder}
            maxLength={100}
          />
        </div>
      ) : null}

      {onRegenerate ? (
        <div className="border-border/70 space-y-2 border-t pt-4">
          <Label htmlFor="slide-editor-regenerate">
            {dict.slides.editor.regenerateLabel}
          </Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Textarea
              id="slide-editor-regenerate"
              value={instruction}
              onChange={(event) => {
                setInstruction(event.target.value);
                setValidationError(null);
              }}
              placeholder={dict.slides.editor.regeneratePlaceholder}
              maxLength={1000}
              rows={2}
              className="min-h-16 flex-1"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => void handleRegenerate()}
              disabled={isRegenerating}
              className="sm:self-start"
            >
              {isRegenerating ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw aria-hidden="true" />
              )}
              {dict.slides.regenerate}
            </Button>
          </div>
        </div>
      ) : null}

      {validationError ? (
        <p
          role="alert"
          className="text-destructive text-sm"
          data-testid="slide-editor-error"
        >
          {validationError}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t pt-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          {dict.slides.cancel}
        </Button>
        <Button type="submit" disabled={isRegenerating}>
          {dict.slides.save}
        </Button>
      </div>
    </form>
  );
}
