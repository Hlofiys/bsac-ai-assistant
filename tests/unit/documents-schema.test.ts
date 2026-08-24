import { describe, expect, it } from "vitest";
import {
  actionItemsResultSchema,
  documentActionSchema,
  letterResultSchema,
  quizResultSchema,
} from "@/lib/validation/documents-schema";

describe("documents-schema", () => {
  it("accepts a quiz result", () => {
    const result = quizResultSchema.safeParse({
      title: "Safety quiz",
      questions: [
        {
          question: "Which option is correct?",
          options: ["First", "Second"],
          correctAnswer: 1,
          explanation: "The document says so.",
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it("rejects a quiz answer outside the options", () => {
    const result = quizResultSchema.safeParse({
      title: "Quiz",
      questions: [
        {
          question: "Question",
          options: ["A", "B"],
          correctAnswer: 2,
        },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("accepts action items and defaults optional fields", () => {
    const result = actionItemsResultSchema.safeParse({
      title: "Follow-up",
      items: [{ action: "Send the report" }],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items[0]).toMatchObject({
        owner: "",
        dueDate: null,
        priority: "medium",
      });
    }
  });

  it("requires an ISO-style due date", () => {
    const result = actionItemsResultSchema.safeParse({
      title: "Follow-up",
      items: [{ action: "Send the report", dueDate: "12/31/2026" }],
    });

    expect(result.success).toBe(false);
  });

  it("accepts a letter and rejects an empty body", () => {
    expect(
      letterResultSchema.safeParse({
        subject: "Meeting follow-up",
        body: "Thank you for meeting with us.",
      }).success,
    ).toBe(true);
    expect(
      letterResultSchema.safeParse({ subject: "Meeting follow-up", body: "" })
        .success,
    ).toBe(false);
  });

  it("restricts document actions to supported tools", () => {
    expect(documentActionSchema.safeParse("quiz").success).toBe(true);
    expect(documentActionSchema.safeParse("summarize").success).toBe(false);
  });
});
