import "server-only";
import { z } from "zod";
import { MAX_FILES_PER_MESSAGE } from "@/lib/files/file-limits";

export const fileAttachmentSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  mediaType: z.string().max(100),
  dataUrl: z
    .string()
    .max(9_000_000)
    .regex(/^data:[^;,]+(;base64)?,/, "dataUrl must be a data URL"),
});

export const chatMessageSchema = z
  .object({
    role: z.enum(["user", "assistant", "system"]),
    content: z.string().trim().min(1).max(12000),
    attachments: z
      .array(fileAttachmentSchema)
      .max(MAX_FILES_PER_MESSAGE)
      .optional(),
  })
  .refine(
    (message) => message.role === "user" || !message.attachments,
    "Only user messages can have attachments.",
  );

export const chatRequestSchema = z.object({
  locale: z.enum(["en", "ru"]).default("ru"),
  messages: z.array(chatMessageSchema).min(1).max(100),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type FileAttachment = z.infer<typeof fileAttachmentSchema>;