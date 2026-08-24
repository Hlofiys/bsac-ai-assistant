"use client";

import * as React from "react";
import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { copyText } from "@/lib/clipboard";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { LetterResult } from "@/lib/validation/documents-schema";

type LetterViewProps = {
  result: LetterResult;
  onClose: () => void;
};

function downloadText(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function toMarkdown(letter: LetterResult): string {
  return [
    `# ${letter.subject}`,
    "",
    letter.recipient,
    "",
    letter.salutation,
    "",
    letter.body,
    "",
    letter.closing,
    letter.sender,
    "",
  ]
    .filter((line, index, lines) => line || (index > 0 && lines[index - 1]))
    .join("\n");
}

function toCopyText(letter: LetterResult): string {
  return [
    letter.recipient,
    letter.salutation,
    letter.body,
    letter.closing,
    letter.sender,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function LetterView({ result, onClose }: LetterViewProps) {
  const { dict } = useLocale();
  const [draft, setDraft] = React.useState(result);
  const [status, setStatus] = React.useState<string | null>(null);

  function update(field: keyof LetterResult, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleCopy() {
    try {
      await copyText(toCopyText(draft));
      setStatus(dict.documents.letterView.copied);
    } catch {
      setStatus(dict.documents.exportError);
    }
  }

  async function handleDocx() {
    setStatus(null);
    try {
      const response = await fetch("/api/documents/docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "letter", result: draft }),
      });
      if (!response.ok) throw new Error("docx");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "letter.docx";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setStatus(dict.documents.exportError);
    }
  }

  return (
    <section className="space-y-4" aria-label={dict.documents.letterView.title}>
      <div>
        <h3 className="font-heading text-lg font-semibold">
          {dict.documents.letterView.title}
        </h3>
        <p className="text-muted-foreground mt-1 text-sm">
          {dict.documents.filesSource}
        </p>
      </div>

      <div className="grid gap-3">
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">
            {dict.documents.letterView.recipient}
          </span>
          <Input
            value={draft.recipient}
            onChange={(event) => update("recipient", event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">
            {dict.documents.letterView.subject}
          </span>
          <Input
            value={draft.subject}
            onChange={(event) => update("subject", event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">
            {dict.documents.letterView.salutation}
          </span>
          <Input
            value={draft.salutation}
            onChange={(event) => update("salutation", event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground">
            {dict.documents.letterView.body}
          </span>
          <Textarea
            value={draft.body}
            onChange={(event) => update("body", event.target.value)}
            rows={10}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">
              {dict.documents.letterView.closing}
            </span>
            <Input
              value={draft.closing}
              onChange={(event) => update("closing", event.target.value)}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">
              {dict.documents.letterView.sender}
            </span>
            <Input
              value={draft.sender}
              onChange={(event) => update("sender", event.target.value)}
            />
          </label>
        </div>
      </div>

      {status ? (
        <p className="text-muted-foreground text-sm" role="status">
          {status}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => void handleCopy()}
        >
          <Copy className="size-4" aria-hidden="true" />
          {dict.documents.letterView.copy}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            downloadText(
              "letter.md",
              toMarkdown(draft),
              "text/markdown;charset=utf-8",
            )
          }
        >
          <Download className="size-4" aria-hidden="true" />
          {dict.documents.letterView.markdown}
        </Button>
        <Button type="button" onClick={() => void handleDocx()}>
          <Download className="size-4" aria-hidden="true" />
          {dict.documents.letterView.docx}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          {dict.documents.close}
        </Button>
      </div>
    </section>
  );
}
