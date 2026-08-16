import "server-only";
import { extractText as extractPdfText } from "unpdf";
import mammoth from "mammoth";
import {
  getSupportedFileType,
  MAX_EXTRACTED_CHARS_PER_FILE,
} from "@/lib/files/file-limits";

const MAX_PDF_PAGES = 400;
const MAX_DOCX_BYTES = 20 * 1024 * 1024;

export class UnsupportedFileTypeError extends Error {
  constructor(readonly filename: string) {
    super(`Unsupported file type: ${filename}`);
    this.name = "UnsupportedFileTypeError";
  }
}

export class FileReadError extends Error {
  constructor(
    readonly filename: string,
    message: string,
  ) {
    super(message);
    this.name = "FileReadError";
  }
}

export type FileAttachment = {
  filename: string;
  mediaType: string;
  dataUrl: string;
};

function decodeDataUrl(dataUrl: string): { mediaType: string; data: Buffer } {
  const match = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(dataUrl);

  if (!match) {
    throw new Error("Invalid data URL format.");
  }

  const mediaType = match[1] ?? "";
  const isBase64 = match[2] !== undefined;
  const payload = match[3] ?? "";

  if (!isBase64) {
    const decoded = decodeURIComponent(payload);
    return { mediaType, data: Buffer.from(decoded, "utf8") };
  }

  return { mediaType, data: Buffer.from(payload, "base64") };
}

function decodeUtf8(buffer: Buffer): string {
  let text = buffer.toString("utf8");

  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  return text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\0/g, "");
}

export function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;

  const slice = text.slice(0, maxChars);
  const lastLineBreak = slice.lastIndexOf("\n");

  if (lastLineBreak > maxChars * 0.7) {
    return slice.slice(0, lastLineBreak) + "\n…[truncated]";
  }

  return slice + "\n…[truncated]";
}

export async function extractPdfTextContent(data: Buffer): Promise<string> {
  const { totalPages, text } = await extractPdfText(
    new Uint8Array(data),
    { mergePages: true },
  );

  if (totalPages > MAX_PDF_PAGES) {
    throw new FileReadError(
      "pdf",
      `PDF has too many pages (${totalPages}).`,
    );
  }

  return text;
}

export async function extractDocxTextContent(data: Buffer): Promise<string> {
  if (data.byteLength > MAX_DOCX_BYTES) {
    throw new FileReadError("docx", "DOCX file is too large to extract.");
  }

  const result = await mammoth.extractRawText({ buffer: data });
  return result.value;
}

export async function extractFileText(attachment: FileAttachment): Promise<string> {
  const { mediaType, data } = decodeDataUrl(attachment.dataUrl);
  const type = getSupportedFileType(attachment.filename, mediaType);

  if (type === null) {
    throw new UnsupportedFileTypeError(attachment.filename);
  }

  let text: string;

  try {
    if (type === "pdf") {
      text = await extractPdfTextContent(data);
    } else if (type === "docx") {
      text = await extractDocxTextContent(data);
    } else {
      text = decodeUtf8(data);
    }
  } catch (error) {
    if (error instanceof FileReadError) throw error;
    console.error(`[files] failed to extract text from ${attachment.filename}:`, error);
    throw new FileReadError(
      attachment.filename,
      `Could not read the file "${attachment.filename}".`,
    );
  }

  return truncateText(text.trim(), MAX_EXTRACTED_CHARS_PER_FILE);
}

export function buildFileTextBlock(
  filename: string,
  text: string,
  budgetChars: number,
): string {
  const capped = truncateText(text, budgetChars);
  return `\n\n[File: ${filename}]\n${capped}\n[End of file]`;
}
