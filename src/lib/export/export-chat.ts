import type { UIMessage } from "ai";
import { getMessageText } from "@/lib/chat-text";
import type { ChatSession } from "@/lib/sessions/types";

export type ChatExportLabels = {
  exportedAt: string;
  user: string;
  assistant: string;
  attachments: string;
  noText: string;
};

type ExportMessage = {
  id: string;
  role: UIMessage["role"];
  text: string;
  attachments: { filename?: string; mediaType?: string }[];
};

function exportMessages(messages: UIMessage[]): ExportMessage[] {
  return messages.map((message) => ({
    id: message.id,
    role: message.role,
    text: getMessageText(message),
    attachments: message.parts.flatMap((part) =>
      part.type === "file"
        ? [{ filename: part.filename, mediaType: part.mediaType }]
        : [],
    ),
  }));
}

function roleLabel(role: UIMessage["role"], labels: ChatExportLabels): string {
  return role === "user" ? labels.user : labels.assistant;
}

export function createChatMarkdown(
  session: ChatSession,
  labels: ChatExportLabels,
): string {
  const lines = [
    `# ${session.title}`,
    "",
    `${labels.exportedAt}: ${new Date().toISOString()}`,
    "",
  ];

  for (const message of exportMessages(session.messages)) {
    lines.push(`## ${roleLabel(message.role, labels)}`, "");

    if (message.text.trim()) {
      lines.push(message.text.trim(), "");
    } else {
      lines.push(labels.noText, "");
    }

    if (message.attachments.length > 0) {
      lines.push(
        `${labels.attachments}: ${message.attachments
          .map((attachment) => attachment.filename ?? "file")
          .join(", ")}`,
        "",
      );
    }
  }

  return `${lines.join("\n").trim()}\n`;
}

export function createChatJson(session: ChatSession): string {
  return `${JSON.stringify(
    {
      version: 1,
      id: session.id,
      title: session.title,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      messages: exportMessages(session.messages),
    },
    null,
    2,
  )}\n`;
}

function fileNameFor(title: string, extension: string): string {
  const safeTitle = title
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLocaleLowerCase()
    .trim()
    .slice(0, 80);

  return `${safeTitle || "chat"}.${extension}`;
}

export function downloadChatExport(
  session: ChatSession,
  format: "markdown" | "json",
  labels: ChatExportLabels,
): void {
  const content =
    format === "markdown"
      ? createChatMarkdown(session, labels)
      : createChatJson(session);
  const extension = format === "markdown" ? "md" : "json";
  const type = format === "markdown" ? "text/markdown" : "application/json";
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileNameFor(session.title, extension);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
