import "server-only";
import { z } from "zod";
import {
  getDataUrlByteSize,
  MAX_FILES_PER_MESSAGE,
  MAX_TOTAL_FILE_SIZE_BYTES,
} from "@/lib/files/file-limits";
import { fileAttachmentSchema } from "@/lib/validation/files-schema";

export { fileAttachmentSchema } from "@/lib/validation/files-schema";

export const chatMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().max(12000),
    attachments: z
      .array(fileAttachmentSchema)
      .max(MAX_FILES_PER_MESSAGE)
      .optional(),
  })
  .superRefine((message, ctx) => {
    if (message.role !== "user" && message.attachments?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["attachments"],
        message: "Only user messages can have attachments.",
      });
    }

    if (message.content.length === 0 && !message.attachments?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "Message content is required unless files are attached.",
      });
    }

    if (message.attachments?.length) {
      const totalBytes = message.attachments.reduce((total, attachment) => {
        const size = getDataUrlByteSize(attachment.dataUrl);
        return total + (size ?? MAX_TOTAL_FILE_SIZE_BYTES + 1);
      }, 0);

      if (totalBytes > MAX_TOTAL_FILE_SIZE_BYTES) {
        ctx.addIssue({
          code: "custom",
          path: ["attachments"],
          message: `Attached files exceed the ${Math.floor(
            MAX_TOTAL_FILE_SIZE_BYTES / (1024 * 1024),
          )} MB total limit.`,
        });
      }
    }
  });

export const chatRequestSchema = z.object({
  locale: z.enum(["en", "ru", "be"]).default("ru"),
  messages: z.array(chatMessageSchema).min(1).max(100),
  knowledge: z.boolean().optional().default(false),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type FileAttachment = z.infer<typeof fileAttachmentSchema>;
