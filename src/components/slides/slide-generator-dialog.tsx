"use client";

import * as React from "react";
import { FileDown, Loader2, Presentation, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SlidePreview } from "@/components/slides/slide-preview";
import { DECK_THEME_IDS, DECK_THEMES } from "@/lib/deck-themes";
import { getFriendlyApiMessage } from "@/lib/slides-errors";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { DeckThemeId, PptxDeck } from "@/lib/validation/slides-schema";

type FormValues = {
  topic: string;
  audience: string;
  slideCount: string;
  additionalInstructions: string;
  theme: DeckThemeId;
};

const INITIAL_FORM: FormValues = {
  topic: "",
  audience: "",
  slideCount: "8",
  additionalInstructions: "",
  theme: "modern-dark",
};

function getDownloadFileName(contentDisposition: string | null): string {
  if (!contentDisposition) return "presentation.pptx";

  const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      // fall through to the plain filename
    }
  }

  const plainMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
  return plainMatch?.[1]?.trim() || "presentation.pptx";
}

type SlideGeneratorDialogProps = {
  triggerLabel?: string;
};

export function SlideGeneratorDialog({
  triggerLabel,
}: SlideGeneratorDialogProps) {
  const { dict, locale } = useLocale();
  const [open, setOpen] = React.useState(false);
  const [values, setValues] = React.useState<FormValues>(INITIAL_FORM);
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [deck, setDeck] = React.useState<PptxDeck | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setDeck(null);
      setError(null);
      setFieldError(null);
    }
  }

  function validateForm(): string | null {
    const topic = values.topic.trim();
    if (topic.length < 3) {
      return dict.slides.validation.topicMin;
    }
    if (topic.length > 500) {
      return dict.slides.validation.topicMax;
    }
    const slideCount = Number(values.slideCount);
    if (!Number.isInteger(slideCount) || slideCount < 3 || slideCount > 20) {
      return dict.slides.validation.slideCount;
    }
    return null;
  }

  async function handleGenerate() {
    const validationError = validateForm();
    if (validationError) {
      setFieldError(validationError);
      setError(null);
      return;
    }

    setFieldError(null);
    setError(null);
    setIsGenerating(true);
    setDeck(null);

    try {
      const response = await fetch("/api/slides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: values.topic.trim(),
          audience: values.audience.trim(),
          slideCount: Number(values.slideCount),
          additionalInstructions: values.additionalInstructions.trim(),
          locale,
          theme: values.theme,
        }),
      });

      const data = (await response.json()) as unknown;

      if (!response.ok) {
        throw new Error(getFriendlyApiMessage(data, response.status, dict));
      }

      const body = data as { success: boolean; deck?: PptxDeck };
      if (!body.success || !body.deck) {
        throw new Error(dict.slides.genericError);
      }

      setDeck(body.deck);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.slides.genericError);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleDownload() {
    if (!deck) return;

    setIsDownloading(true);
    setError(null);

    try {
      const response = await fetch("/api/pptx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deck),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as unknown;
        throw new Error(getFriendlyApiMessage(data, response.status, dict));
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = getDownloadFileName(
        response.headers.get("Content-Disposition"),
      );
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.slides.downloadError);
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button variant="secondary">
            <Presentation className="size-4" aria-hidden="true" />
            {triggerLabel ?? dict.slides.trigger}
          </Button>
        }
      />
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{dict.slides.title}</DialogTitle>
          <DialogDescription>{dict.slides.description}</DialogDescription>
        </DialogHeader>

        {deck ? (
          <SlidePreview deck={deck} />
        ) : (
          <div className="space-y-4 py-2">
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="slide-topic">{dict.slides.topicLabel}</Label>
                <Input
                  id="slide-topic"
                  value={values.topic}
                  onChange={(event) =>
                    setValues((prev) => ({
                      ...prev,
                      topic: event.target.value,
                    }))
                  }
                  placeholder={dict.slides.topicPlaceholder}
                  maxLength={500}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="slide-audience">
                    {dict.slides.audienceLabel}
                  </Label>
                  <Input
                    id="slide-audience"
                    value={values.audience}
                    onChange={(event) =>
                      setValues((prev) => ({
                        ...prev,
                        audience: event.target.value,
                      }))
                    }
                    placeholder={dict.slides.audiencePlaceholder}
                    maxLength={300}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slide-count">
                    {dict.slides.slideCountLabel}
                  </Label>
                  <Input
                    id="slide-count"
                    type="number"
                    min={3}
                    max={20}
                    value={values.slideCount}
                    onChange={(event) =>
                      setValues((prev) => ({
                        ...prev,
                        slideCount: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{dict.slides.themeLabel}</Label>
                <div
                  role="radiogroup"
                  aria-label={dict.slides.themeLabel}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                >
                  {DECK_THEME_IDS.map((themeId) => {
                    const theme = DECK_THEMES[themeId];
                    const selected = values.theme === themeId;
                    return (
                      <button
                        key={themeId}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          setValues((prev) => ({ ...prev, theme: themeId }))
                        }
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition-colors ${
                          selected
                            ? "border-primary bg-primary/5 ring-primary ring-1"
                            : "border-border hover:bg-muted"
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                          style={{ backgroundColor: `#${theme.bg}` }}
                          aria-hidden="true"
                        />
                        <span className="min-w-0 truncate">
                          {dict.slides.themes[themeId]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slide-instructions">
                  {dict.slides.instructionsLabel}
                </Label>
                <Textarea
                  id="slide-instructions"
                  value={values.additionalInstructions}
                  onChange={(event) =>
                    setValues((prev) => ({
                      ...prev,
                      additionalInstructions: event.target.value,
                    }))
                  }
                  placeholder={dict.slides.instructionsPlaceholder}
                  maxLength={1000}
                  rows={3}
                />
              </div>
            </div>

            {fieldError ? (
              <p
                role="alert"
                className="text-destructive text-sm"
                data-testid="slide-field-error"
              >
                {fieldError}
              </p>
            ) : null}
          </div>
        )}

        {error ? (
          <p
            role="alert"
            className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-4 py-3 text-sm"
            data-testid="slide-error"
          >
            {error}
          </p>
        ) : null}

        <DialogFooter className="gap-2">
          {deck ? (
            <>
              <Button
                variant="outline"
                onClick={() => setDeck(null)}
                disabled={isDownloading}
              >
                {dict.slides.generateAgain}
              </Button>
              <Button
                onClick={() => void handleDownload()}
                disabled={isDownloading}
              >
                {isDownloading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileDown className="size-4" aria-hidden="true" />
                )}
                {dict.slides.download}
              </Button>
            </>
          ) : (
            <Button
              onClick={() => void handleGenerate()}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="size-4" aria-hidden="true" />
              )}
              {isGenerating ? dict.slides.generating : dict.slides.generate}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
