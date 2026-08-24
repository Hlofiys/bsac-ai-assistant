import { z } from "zod";
import { fileAttachmentListSchema } from "@/lib/validation/files-schema";

export const documentActionSchema = z.enum([
  "quiz",
  "action-items",
  "letter",
  "presentation",
]);

// Kept as a short alias for callers that refer to the request field as action.
export const actionSchema = documentActionSchema;

export const quizQuestionSchema = z
  .object({
    question: z.string().trim().min(1).max(500),
    options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
    correctAnswer: z.number().int().min(0).max(5),
    explanation: z.string().trim().max(600).default(""),
  })
  .superRefine((question, ctx) => {
    if (question.correctAnswer >= question.options.length) {
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswer"],
        message: "Correct answer must refer to an available option.",
      });
    }
  });

export const quizResultSchema = z.object({
  title: z.string().trim().min(1).max(200),
  instructions: z.string().trim().max(500).default(""),
  questions: z.array(quizQuestionSchema).min(1).max(30),
});

export const actionItemSchema = z.object({
  action: z.string().trim().min(1).max(500),
  owner: z.string().trim().max(160).default(""),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Due date must use YYYY-MM-DD format.")
    .nullable()
    .default(null),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export const actionItemsResultSchema = z.object({
  title: z.string().trim().min(1).max(200),
  items: z.array(actionItemSchema).max(100),
});

export const letterResultSchema = z.object({
  recipient: z.string().trim().max(200).default(""),
  subject: z.string().trim().min(1).max(200),
  salutation: z.string().trim().max(200).default(""),
  body: z.string().trim().min(1).max(20_000),
  closing: z.string().trim().max(200).default(""),
  sender: z.string().trim().max(200).default(""),
});

export const documentsRequestSchema = z.object({
  action: documentActionSchema,
  locale: z.enum(["en", "ru", "be"]).default("ru"),
  files: fileAttachmentListSchema,
});

export const documentDocxRequestSchema = z.object({
  kind: z.enum(["letter", "action-items"]),
  result: z.unknown(),
});

export type DocumentAction = z.infer<typeof documentActionSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type QuizResult = z.infer<typeof quizResultSchema>;
export type ActionItem = z.infer<typeof actionItemSchema>;
export type ActionItemsResult = z.infer<typeof actionItemsResultSchema>;
export type LetterResult = z.infer<typeof letterResultSchema>;
export type DocumentsRequest = z.infer<typeof documentsRequestSchema>;

// These aliases make the result schemas convenient to consume from tests and
// UI code without coupling callers to the route's response terminology.
export const quizSchema = quizResultSchema;
export const actionItemsSchema = actionItemsResultSchema;
export const letterSchema = letterResultSchema;
export const quizOutputSchema = quizResultSchema;
export const actionItemsOutputSchema = actionItemsResultSchema;
export const letterOutputSchema = letterResultSchema;
export const documentRequestSchema = documentsRequestSchema;
