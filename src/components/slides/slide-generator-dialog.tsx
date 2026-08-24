"use client";

import * as React from "react";
import {
  FileDown,
  FileText,
  Loader2,
  Presentation,
  Sparkles,
  X,
} from "lucide-react";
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
import { SlideEditor } from "@/components/slides/slide-editor";
import { SlidePreview } from "@/components/slides/slide-preview";
import { DECK_THEME_IDS, DECK_THEMES } from "@/lib/deck-themes";
import { filesToFileUIParts } from "@/lib/files/file-ui-parts";
import {
  clearDraft,
  flushDraftSave,
  loadDraft,
  scheduleDraftSave,
} from "@/lib/slides/draft-storage";
import { getFriendlyApiMessage } from "@/lib/slides-errors";
import { useLocale } from "@/lib/i18n/locale-provider";
import {
  pptxSlideSchema,
  type DeckThemeId,
  type PptxDeck,
  type PptxSlide,
} from "@/lib/validation/slides-schema";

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
  initialFiles?: File[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function SlideGeneratorDialog({
  triggerLabel,
  initialFiles,
  open: controlledOpen,
  onOpenChange,
}: SlideGeneratorDialogProps) {
  const { dict, locale } = useLocale();
  const [internalOpen, setInternalOpen] = React.useState(false);
  const open = controlledOpen ?? internalOpen;
  const isControlled = controlledOpen !== undefined;
  const [values, setValues] = React.useState<FormValues>(INITIAL_FORM);
  const [fieldError, setFieldError] = React.useState<string | null>(null);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  const [isRegenerating, setIsRegenerating] = React.useState(false);
  const [deck, setDeck] = React.useState<PptxDeck | null>(null);
  const [pendingDraft, setPendingDraft] = React.useState<PptxDeck | null>(null);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [editingIndex, setEditingIndex] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [attachedFilesState, setAttachedFilesState] = React.useState<
    File[] | null
  >(null);
  const attachedFiles = attachedFilesState ?? initialFiles ?? [];

  function handleOpenChange(nextOpen: boolean) {
    if (isControlled) {
      onOpenChange?.(nextOpen);
    } else {
      setInternalOpen(nextOpen);
    }

    if (!nextOpen) {
      flushDraftSave();
      setDeck(null);
      setPendingDraft(null);
      setActiveIndex(null);
      setEditingIndex(null);
      setAttachedFilesState(null);
      return;
    }

    setDeck(null);
    setPendingDraft(loadDraft());
    setActiveIndex(null);
    setEditingIndex(null);
    setError(null);
    setFieldError(null);
    setAttachedFilesState(initialFiles ?? []);
  }

  React.useEffect(() => {
    if (open && deck) scheduleDraftSave(deck);
  }, [deck, open]);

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
      const fileParts =
        attachedFiles.length > 0
          ? await filesToFileUIParts(attachedFiles)
          : [];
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
          ...(fileParts.length > 0
            ? {
                files: fileParts.map((part) => ({
                  filename: part.filename ?? "attachment",
                  mediaType: part.mediaType,
                  dataUrl: part.url,
                })),
              }
            : {}),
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
      setPendingDraft(null);
      setActiveIndex(null);
      setEditingIndex(null);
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
      clearDraft();
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.slides.downloadError);
    } finally {
      setIsDownloading(false);
    }
  }

  function handleRestoreDraft() {
    if (!pendingDraft) return;
    setDeck(pendingDraft);
    setPendingDraft(null);
    setActiveIndex(null);
    setEditingIndex(null);
    setError(null);
  }

  function handleDiscardDraft() {
    clearDraft();
    setPendingDraft(null);
  }

  function handleGenerateAgain() {
    clearDraft();
    setDeck(null);
    setPendingDraft(null);
    setActiveIndex(null);
    setEditingIndex(null);
    setError(null);
  }

  function handleSaveSlide(index: number, slide: PptxSlide) {
    setDeck((current) => {
      if (!current || !current.slides[index]) return current;
      return {
        ...current,
        slides: current.slides.map((currentSlide, slideIndex) =>
          slideIndex === index ? slide : currentSlide,
        ),
      };
    });
    setActiveIndex(index);
    setEditingIndex(null);
  }

  function handleMoveSlide(index: number, direction: "up" | "down") {
    if (!deck) return;
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= deck.slides.length) return;

    setDeck((current) => {
      if (!current) return current;
      const slides = [...current.slides];
      const currentSlide = slides[index];
      const targetSlide = slides[target];
      if (!currentSlide || !targetSlide) return current;
      slides[index] = targetSlide;
      slides[target] = currentSlide;
      return { ...current, slides };
    });

    setActiveIndex((current) =>
      current === index ? target : current === target ? index : current,
    );
    setEditingIndex((current) =>
      current === index ? target : current === target ? index : current,
    );
  }

  function handleDeleteSlide(index: number) {
    if (!deck || deck.slides.length <= 1) return;

    const nextActiveIndex = Math.min(index, deck.slides.length - 2);
    setDeck((current) => {
      if (!current || current.slides.length <= 1) return current;
      return {
        ...current,
        slides: current.slides.filter((_, slideIndex) => slideIndex !== index),
      };
    });
    setActiveIndex((current) => {
      if (current === null) return null;
      if (current === index) return nextActiveIndex;
      return current > index ? current - 1 : current;
    });
    setEditingIndex((current) => {
      if (current === index) return null;
      return current !== null && current > index ? current - 1 : current;
    });
  }

  function handleAddSlide() {
    if (!deck || deck.slides.length >= 20) return;

    const newIndex = deck.slides.length;
    const newSlide: PptxSlide = {
      title: dict.slides.newSlide,
      bullets: [],
      layout: "content",
    };
    setDeck((current) =>
      current ? { ...current, slides: [...current.slides, newSlide] } : current,
    );
    setActiveIndex(newIndex);
    setEditingIndex(newIndex);
  }

  async function handleRegenerateSlide(index: number, instruction: string) {
    if (!deck) return;

    setIsRegenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/slides/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deck, index, instruction, locale }),
      });
      const data = (await response.json()) as unknown;

      if (!response.ok) {
        throw new Error(getFriendlyApiMessage(data, response.status, dict));
      }

      const body = data as { success: boolean; slide?: unknown };
      const parsed = body.success
        ? pptxSlideSchema.safeParse(body.slide)
        : null;
      if (!parsed?.success) throw new Error(dict.slides.genericError);

      setDeck((current) => {
        if (!current || !current.slides[index]) return current;
        return {
          ...current,
          slides: current.slides.map((currentSlide, slideIndex) =>
            slideIndex === index ? parsed.data : currentSlide,
          ),
        };
      });
      setActiveIndex(index);
    } catch (err) {
      setError(err instanceof Error ? err.message : dict.slides.genericError);
    } finally {
      setIsRegenerating(false);
    }
  }

  const editingSlide =
    deck && editingIndex !== null ? (deck.slides[editingIndex] ?? null) : null;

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
          <div className="space-y-4">
            {editingSlide && editingIndex !== null ? (
              <SlideEditor
                key={`${editingIndex}-${JSON.stringify(editingSlide)}`}
                slide={editingSlide}
                onSave={(slide) => handleSaveSlide(editingIndex, slide)}
                onCancel={() => setEditingIndex(null)}
                onRegenerate={(instruction) => {
                  if (editingIndex === null) return Promise.resolve();
                  return handleRegenerateSlide(editingIndex, instruction);
                }}
                isRegenerating={isRegenerating}
              />
            ) : null}
            <SlidePreview
              deck={deck}
              activeIndex={activeIndex}
              onEdit={(index) => {
                setActiveIndex(index);
                setEditingIndex(index);
              }}
              onMove={handleMoveSlide}
              onDelete={handleDeleteSlide}
              onAdd={handleAddSlide}
              canAdd={deck.slides.length < 20}
            />
          </div>
        ) : pendingDraft ? (
          <div
            className="bg-muted/30 flex flex-col gap-4 rounded-xl border p-5"
            data-testid="slide-draft-prompt"
          >
            <div>
              <h3 className="font-heading text-sm font-semibold">
                {dict.slides.draftRestored}
              </h3>
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={handleDiscardDraft}>
                {dict.slides.discardDraft}
              </Button>
              <Button onClick={handleRestoreDraft}>
                {dict.slides.restoreDraft}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {attachedFiles.length > 0 ? (
              <div
                className="bg-muted/30 flex flex-wrap items-center gap-2 rounded-lg border p-2"
                role="list"
                aria-label={dict.chat.filesLabel}
              >
                {attachedFiles.map((file, index) => (
                  <span
                    key={`${file.name}-${file.size}-${index}`}
                    role="listitem"
                    className="bg-secondary text-secondary-foreground flex max-w-52 items-center gap-1.5 rounded-full py-1 pr-1 pl-2 text-xs"
                  >
                    <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{file.name}</span>
                    <button
                      type="button"
                      className="hover:bg-background/50 rounded-full p-0.5"
                      onClick={() =>
                        setAttachedFilesState(
                          attachedFiles.filter(
                            (_, fileIndex) => fileIndex !== index,
                          ),
                        )
                      }
                      aria-label={dict.chat.removeFile.replace(
                        "{name}",
                        file.name,
                      )}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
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
                onClick={handleGenerateAgain}
                disabled={isDownloading || isRegenerating}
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
