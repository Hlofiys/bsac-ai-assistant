import { describe, expect, it } from "vitest";
import type { UIMessage } from "ai";
import {
  deriveSessionTitle,
  MAX_SESSION_TITLE_LENGTH,
  normalizeSessionTitle,
  sessionMatchesQuery,
} from "@/lib/sessions/session-store";

function userMessage(text: string): UIMessage {
  return {
    id: "user-1",
    role: "user",
    parts: [{ type: "text", text }],
  };
}

function fileOnlyMessage(): UIMessage {
  return {
    id: "user-1",
    role: "user",
    parts: [
      {
        type: "file",
        filename: "notes.pdf",
        mediaType: "application/pdf",
        url: "data:application/pdf;base64,AAAA",
      },
    ],
  };
}

describe("deriveSessionTitle", () => {
  it("returns null for empty messages", () => {
    expect(deriveSessionTitle([])).toBeNull();
  });

  it("returns null when there is no user message", () => {
    const messages: UIMessage[] = [
      {
        id: "a-1",
        role: "assistant",
        parts: [{ type: "text", text: "Hello!" }],
      },
    ];
    expect(deriveSessionTitle(messages)).toBeNull();
  });

  it("returns null for a file-only user message", () => {
    expect(deriveSessionTitle([fileOnlyMessage()])).toBeNull();
  });

  it("uses the first user message text", () => {
    expect(deriveSessionTitle([userMessage("Tell me about BSAC")])).toBe(
      "Tell me about BSAC",
    );
  });

  it("collapses whitespace and trims", () => {
    expect(deriveSessionTitle([userMessage("  Tell   me\nabout BSAC  ")])).toBe(
      "Tell me about BSAC",
    );
  });

  it("truncates long messages at 50 characters", () => {
    const long = "a".repeat(100);
    const title = deriveSessionTitle([userMessage(long)]);
    expect(title?.length).toBe(51); // 50 chars + ellipsis
    expect(title?.endsWith("…")).toBe(true);
  });

  it("ignores messages after the first user message", () => {
    const messages = [
      userMessage("First question"),
      userMessage("Second question"),
    ];
    expect(deriveSessionTitle(messages)).toBe("First question");
  });
});

describe("session productivity helpers", () => {
  it("normalizes and limits manual session titles", () => {
    expect(normalizeSessionTitle("  A   useful   chat  ")).toBe(
      "A useful chat",
    );
    expect(normalizeSessionTitle(" ")).toBeNull();
    expect(normalizeSessionTitle("x".repeat(100))).toHaveLength(
      MAX_SESSION_TITLE_LENGTH,
    );
  });

  it("searches session titles, message text, and attachment names", () => {
    const session = { title: "Faculty meeting" };
    const messages: UIMessage[] = [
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
            url: "",
          },
        ],
      },
    ];

    expect(sessionMatchesQuery(session, messages, "faculty")).toBe(true);
    expect(sessionMatchesQuery(session, messages, "agenda")).toBe(true);
    expect(sessionMatchesQuery(session, messages, "agenda.docx")).toBe(true);
    expect(sessionMatchesQuery(session, messages, "library")).toBe(false);
  });
});
