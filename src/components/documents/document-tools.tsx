"use client";

import * as React from "react";
import { FileText, Loader2, Presentation, X } from "lucide-react";
import { ActionItemsView } from "@/components/documents/action-items-view";
import { LetterView } from "@/components/documents/letter-view";
import { QuizView } from "@/components/documents/quiz-view";
import { Button } from "@/components/ui/button";
import { filesToFileUIParts } from "@/lib/files/file-ui-parts";
import { getFriendlyApiMessage } from "@/lib/slides-errors";
import { useLocale } from "@/lib/i18n/locale-provider";
import {
  actionItemsResultSchema,
  letterResultSchema,
  quizResultSchema,
  type ActionItemsResult,
  type LetterResult,
  type QuizResult,
} from "@/lib/validation/documents-schema";

type DocumentToolsProps = {
  files: File[];
  onClose: () => void;
  isStreaming: boolean;
  onPresentation?: (files: File[]) => void;
};

type DocumentResult =
  | { action: "quiz"; result: QuizResult }
  | { action: "action-items"; result: ActionItemsResult }
  | { action: "letter"; result: LetterResult };

export function DocumentTools({
  files,
  onClose,
  isStreaming,
  onPresentation,
}: DocumentToolsProps) {
  const { dict, locale } = useLocale();
  const [result, setResult] = React.useState<DocumentResult | null>(null);
  const [isWorking, setIsWorking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function runAction(action: "quiz" | "action-items" | "letter") {
    if (isWorking || isStreaming) return;
    setIsWorking(true);
    setError(null);

    try {
      const fileParts = await filesToFileUIParts(files);
      const response = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          locale,
          files: fileParts.map((part) => ({
            filename: part.filename ?? "attachment",
            mediaType: part.mediaType,
            dataUrl: part.url,
          })),
        }),
      });
      const data = (await response.json().catch(() => null)) as unknown;
      if (!response.ok) {
        throw new Error(getFriendlyApiMessage(data, response.status, dict));
      }

      const rawResult =
        typeof data === "object" && data !== null && "result" in data
          ? (data as { result?: unknown }).result
          : undefined;
      const parsed =
        action === "quiz"
          ? quizResultSchema.safeParse(rawResult)
          : action === "action-items"
            ? actionItemsResultSchema.safeParse(rawResult)
            : letterResultSchema.safeParse(rawResult);

      if (!parsed.success) throw new Error(dict.documents.error);
      setResult({ action, result: parsed.data } as DocumentResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : dict.documents.error);
    } finally {
      setIsWorking(false);
    }
  }

  function handlePresentation() {
    onPresentation?.(files);
    onClose();
  }

  if (result) {
    return (
      <div
        className="mx-auto w-full max-w-3xl px-4 pt-4 pb-4"
        data-testid="document-tools"
        aria-label={dict.documents.toolsLabel}
      >
        <div className="border-primary/20 bg-primary/[0.03] max-h-[60vh] overflow-y-auto rounded-xl border p-5 shadow-sm">
          {result.action === "quiz" ? (
            <QuizView result={result.result} onClose={onClose} />
          ) : result.action === "action-items" ? (
            <ActionItemsView result={result.result} onClose={onClose} />
          ) : (
            <LetterView result={result.result} onClose={onClose} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto w-full max-w-3xl px-4 pt-2 pb-3"
      data-testid="document-tools"
      aria-label={dict.documents.toolsLabel}
    >
      <div className="bg-muted/20 flex flex-wrap items-center gap-2 rounded-xl border p-2">
        <span className="text-muted-foreground flex items-center gap-1.5 px-1 text-xs font-medium">
          <FileText className="size-3.5" aria-hidden="true" />
          {dict.documents.toolsLabel}
        </span>
        {files.map((file, index) => (
          <span
            key={`${file.name}-${file.size}-${index}`}
            className="bg-secondary text-secondary-foreground max-w-44 truncate rounded-full px-2 py-1 text-xs"
            title={file.name}
          >
            {file.name}
          </span>
        ))}
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isWorking || isStreaming}
            onClick={() => void runAction("quiz")}
          >
            {isWorking ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : null}
            {dict.documents.quiz}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isWorking || isStreaming}
            onClick={() => void runAction("action-items")}
          >
            {dict.documents.actionItems}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isWorking || isStreaming}
            onClick={() => void runAction("letter")}
          >
            {dict.documents.letter}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={isWorking || isStreaming || !onPresentation}
            onClick={handlePresentation}
          >
            <Presentation className="size-3.5" aria-hidden="true" />
            {dict.documents.presentation}
          </Button>
        </div>
        {isWorking ? (
          <span className="text-muted-foreground text-xs" role="status">
            {dict.documents.processing}
          </span>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="ml-auto"
          onClick={onClose}
          aria-label={dict.documents.close}
          title={dict.documents.close}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
      {error ? (
        <p className="text-destructive mt-2 text-sm" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
