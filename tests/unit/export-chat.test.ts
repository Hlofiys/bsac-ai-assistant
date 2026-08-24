import { describe, expect, it } from "vitest";
import type { ChatSession } from "@/lib/sessions/types";
import { createChatJson, createChatMarkdown } from "@/lib/export/export-chat";

const labels = {
  exportedAt: "Exported at",
  user: "You",
  assistant: "Assistant",
  attachments: "Attachments",
  noText: "(No text)",
};

const session: ChatSession = {
  id: "session-1",
  title: "Faculty meeting",
  createdAt: 1,
  updatedAt: 2,
  messages: [
    {
      id: "user-1",
      role: "user",
      parts: [
        { type: "text", text: "Prepare the agenda" },
        {
          type: "file",
          filename: "agenda.docx",
          mediaType:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          url: "data:application/octet-stream;base64,secret",
        },
      ],
    },
    {
      id: "assistant-1",
      role: "assistant",
      parts: [{ type: "text", text: "Here is the agenda." }],
    },
  ],
};

describe("export-chat", () => {
  it("creates readable Markdown without file data URLs", () => {
    const markdown = createChatMarkdown(session, labels);

    expect(markdown).toContain("# Faculty meeting");
    expect(markdown).toContain("## You");
    expect(markdown).toContain("Prepare the agenda");
    expect(markdown).toContain("Attachments: agenda.docx");
    expect(markdown).not.toContain("secret");
  });

  it("creates structured JSON without file data URLs", () => {
    const parsed = JSON.parse(createChatJson(session)) as {
      title: string;
      messages: { text: string; attachments: { filename?: string }[] }[];
    };

    expect(parsed.title).toBe("Faculty meeting");
    expect(parsed.messages[0]?.text).toBe("Prepare the agenda");
    expect(parsed.messages[0]?.attachments[0]?.filename).toBe("agenda.docx");
    expect(JSON.stringify(parsed)).not.toContain("secret");
  });
});
