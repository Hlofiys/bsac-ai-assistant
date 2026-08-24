import { z } from "zod";
import {
  getDataUrlByteSize,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES_PER_MESSAGE,
  MAX_TOTAL_FILE_SIZE_BYTES,
} from "@/lib/files/file-limits";

const DATA_URL_MAX_LENGTH = 9_000_000;

/** A browser attachment encoded as a data URL for a server route. */
export const fileAttachmentSchema = z
  .object({
    filename: z.string().trim().min(1).max(255),
    mediaType: z.string().trim().max(100),
    dataUrl: z
      .string()
      .max(DATA_URL_MAX_LENGTH)
      .regex(/^data:[^;,]+(?:;[^;,]+)*,/, "dataUrl must be a data URL"),
  })
  .superRefine((attachment, ctx) => {
    const size = getDataUrlByteSize(attachment.dataUrl);
    if (size === null || size <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["dataUrl"],
        message: "dataUrl must contain file data.",
      });
      return;
    }

    if (size > MAX_FILE_SIZE_BYTES) {
      ctx.addIssue({
        code: "custom",
        path: ["dataUrl"],
        message: `The file exceeds the ${Math.floor(MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB limit.`,
      });
    }
  });

export const fileAttachmentListSchema = z
  .array(fileAttachmentSchema)
  .min(1)
  .max(MAX_FILES_PER_MESSAGE)
  .superRefine((attachments, ctx) => {
    const totalBytes = attachments.reduce(
      (total, attachment) =>
        total + (getDataUrlByteSize(attachment.dataUrl) ?? 0),
      0,
    );

    if (totalBytes > MAX_TOTAL_FILE_SIZE_BYTES) {
      ctx.addIssue({
        code: "custom",
        message: `Attached files exceed the ${Math.floor(MAX_TOTAL_FILE_SIZE_BYTES / (1024 * 1024))} MB total limit.`,
      });
    }
  });

export type FileAttachment = z.infer<typeof fileAttachmentSchema>;
