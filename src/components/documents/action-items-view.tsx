"use client";

import * as React from "react";
import { Copy, Download, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { copyText } from "@/lib/clipboard";
import { useLocale } from "@/lib/i18n/locale-provider";
import type {
  ActionItem,
  ActionItemsResult,
} from "@/lib/validation/documents-schema";

type ActionItemsViewProps = {
  result: ActionItemsResult;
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

function toMarkdown(result: ActionItemsResult): string {
  const rows = result.items.map(
    (item) =>
      `| ${item.action.replaceAll("|", "\\|")} | ${item.owner.replaceAll("|", "\\|")} | ${item.dueDate ?? ""} | ${item.priority} |`,
  );
  return [
    `# ${result.title}`,
    "",
    "| Action | Owner | Due date | Priority |",
    "| --- | --- | --- | --- |",
    ...rows,
    "",
  ].join("\n");
}

function toCopyText(result: ActionItemsResult): string {
  return [
    result.title,
    ...result.items.map(
      (item, index) =>
        `${index + 1}. ${item.action} | ${item.owner || "-"} | ${item.dueDate ?? "-"} | ${item.priority}`,
    ),
  ].join("\n");
}

export function ActionItemsView({ result, onClose }: ActionItemsViewProps) {
  const { dict } = useLocale();
  const [draft, setDraft] = React.useState(result);
  const [status, setStatus] = React.useState<string | null>(null);

  function updateItem(index: number, patch: Partial<ActionItem>) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function addItem() {
    setDraft((current) => ({
      ...current,
      items: [
        ...current.items,
        { action: "", owner: "", dueDate: null, priority: "medium" },
      ],
    }));
  }

  function removeItem(index: number) {
    setDraft((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function handleCopy() {
    try {
      await copyText(toCopyText(draft));
      setStatus(dict.documents.actionItemsView.copied);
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
        body: JSON.stringify({ kind: "action-items", result: draft }),
      });
      if (!response.ok) throw new Error("docx");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "action-items.docx";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      setStatus(dict.documents.exportError);
    }
  }

  return (
    <section
      className="space-y-4"
      aria-label={dict.documents.actionItemsView.title}
    >
      <div>
        <h3 className="font-heading text-lg font-semibold">{draft.title}</h3>
        <p className="text-muted-foreground mt-1 text-sm">
          {dict.documents.filesSource}
        </p>
      </div>

      {draft.items.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {dict.documents.actionItemsView.empty}
        </p>
      ) : (
        <div className="space-y-3">
          {draft.items.map((item, index) => (
            <div
              key={`action-item-${index}`}
              className="bg-muted/30 grid gap-3 rounded-xl border p-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_150px_120px_auto] sm:items-end"
            >
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {dict.documents.actionItemsView.action}
                </span>
                <Textarea
                  value={item.action}
                  onChange={(event) =>
                    updateItem(index, { action: event.target.value })
                  }
                  rows={2}
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {dict.documents.actionItemsView.owner}
                </span>
                <Input
                  value={item.owner}
                  onChange={(event) =>
                    updateItem(index, { owner: event.target.value })
                  }
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {dict.documents.actionItemsView.dueDate}
                </span>
                <Input
                  type="date"
                  value={item.dueDate ?? ""}
                  onChange={(event) =>
                    updateItem(index, {
                      dueDate: event.target.value || null,
                    })
                  }
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {dict.documents.actionItemsView.priority}
                </span>
                <select
                  value={item.priority}
                  onChange={(event) =>
                    updateItem(index, {
                      priority: event.target.value as ActionItem["priority"],
                    })
                  }
                  className="border-input bg-background h-9 w-full rounded-md border px-2 text-sm"
                >
                  <option value="low">low</option>
                  <option value="medium">medium</option>
                  <option value="high">high</option>
                </select>
              </label>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeItem(index)}
                aria-label={`${dict.documents.actionItemsView.remove} ${index + 1}`}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {status ? (
        <p className="text-muted-foreground text-sm" role="status">
          {status}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={addItem}>
          <Plus className="size-4" aria-hidden="true" />
          {dict.documents.actionItemsView.add}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => void handleCopy()}
        >
          <Copy className="size-4" aria-hidden="true" />
          {dict.documents.actionItemsView.copy}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            downloadText(
              "action-items.md",
              toMarkdown(draft),
              "text/markdown;charset=utf-8",
            )
          }
        >
          <Download className="size-4" aria-hidden="true" />
          {dict.documents.actionItemsView.markdown}
        </Button>
        <Button type="button" onClick={() => void handleDocx()}>
          <Download className="size-4" aria-hidden="true" />
          {dict.documents.actionItemsView.docx}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          {dict.documents.close}
        </Button>
      </div>
    </section>
  );
}
