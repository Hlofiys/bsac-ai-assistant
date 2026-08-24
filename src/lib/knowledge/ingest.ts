import "server-only";

import { createHash } from "node:crypto";
import mammoth from "mammoth";
import { extractText as extractPdfText } from "unpdf";
import {
  getSupportedFileType,
  type SupportedFileType,
} from "@/lib/files/file-limits";
import type { FileAttachment } from "@/lib/validation/files-schema";
import type { KnowledgeChunk, KnowledgeDocument } from "@/lib/knowledge/types";

export const KNOWLEDGE_CHUNK_SIZE = 1_200;
export const KNOWLEDGE_CHUNK_OVERLAP = 200;
export const MAX_KNOWLEDGE_DOCUMENT_CHARS = 400_000;
export const MAX_KNOWLEDGE_PDF_PAGES = 400;
export const MAX_KNOWLEDGE_DOCX_BYTES = 20 * 1024 * 1024;

export type ChunkOptions = {
  chunkSize?: number;
  overlap?: number;
};

export type ExtractedKnowledgePage = {
  text: string;
  page?: number;
};

function normalizeText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\0/g, "")
    .trim();
}

function hash(value: string | Buffer): string {
  return createHash("sha256").update(value).digest("hex");
}

function decodeDataUrl(dataUrl: string): { mediaType: string; data: Buffer } {
  const match = /^data:([^;,]+)(?:;[^,]+)?,([\s\S]*)$/i.exec(dataUrl);
  if (!match) throw new Error("Invalid data URL.");

  const mediaType = match[1] ?? "application/octet-stream";
  const header = dataUrl.slice(0, dataUrl.indexOf(",")).toLowerCase();
  const payload = match[2] ?? "";
  if (header.includes(";base64")) {
    return { mediaType, data: Buffer.from(payload, "base64") };
  }
  return { mediaType, data: Buffer.from(decodeURIComponent(payload), "utf8") };
}

function findChunkEnd(text: string, start: number, desiredEnd: number): number {
  if (desiredEnd >= text.length) return text.length;
  const boundary = Math.max(start + 1, text.lastIndexOf(" ", desiredEnd));
  return boundary > start + Math.floor((desiredEnd - start) * 0.5)
    ? boundary
    : desiredEnd;
}

/** Split text into bounded, overlapping chunks without getting stuck on long words. */
export function chunkText(text: string, options?: ChunkOptions): string[];
export function chunkText(
  text: string,
  chunkSize: number,
  overlap?: number,
): string[];
export function chunkText(
  text: string,
  optionsOrSize: ChunkOptions | number = {},
  positionalOverlap = KNOWLEDGE_CHUNK_OVERLAP,
): string[] {
  const chunkSize =
    typeof optionsOrSize === "number"
      ? optionsOrSize
      : (optionsOrSize.chunkSize ?? KNOWLEDGE_CHUNK_SIZE);
  const overlap =
    typeof optionsOrSize === "number"
      ? positionalOverlap
      : (optionsOrSize.overlap ?? KNOWLEDGE_CHUNK_OVERLAP);
  const normalized = normalizeText(text);
  if (!normalized) return [];
  if (!Number.isInteger(chunkSize) || chunkSize < 1) {
    throw new Error("chunkSize must be a positive integer.");
  }
  if (!Number.isInteger(overlap) || overlap < 0 || overlap >= chunkSize) {
    throw new Error("overlap must be less than chunkSize.");
  }

  const chunks: string[] = [];
  let start = 0;
  while (start < normalized.length) {
    const end = findChunkEnd(normalized, start, start + chunkSize);
    const chunk = normalized.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end >= normalized.length) break;

    let nextStart = Math.max(start + 1, end - overlap);
    while (nextStart < normalized.length && /\s/.test(normalized[nextStart]!)) {
      nextStart += 1;
    }
    start = nextStart;
  }

  return chunks;
}

export function dedupeChunks(chunks: KnowledgeChunk[]): KnowledgeChunk[] {
  const seen = new Set<string>();
  const result: KnowledgeChunk[] = [];
  for (const chunk of chunks) {
    const key = normalizeText(chunk.text)
      .toLocaleLowerCase()
      .replace(/\s+/g, " ");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push({ ...chunk, hash: hash(key) });
  }
  return result.map((chunk, index) => ({ ...chunk, chunkIndex: index }));
}

async function extractPages(
  type: SupportedFileType,
  data: Buffer,
): Promise<ExtractedKnowledgePage[]> {
  if (type === "pdf") {
    const result = await extractPdfText(new Uint8Array(data), {
      mergePages: false,
    });
    if (result.totalPages > MAX_KNOWLEDGE_PDF_PAGES) {
      throw new Error(`PDF has too many pages (${result.totalPages}).`);
    }
    return (Array.isArray(result.text) ? result.text : [result.text]).map(
      (text, index) => ({ text: normalizeText(text), page: index + 1 }),
    );
  }

  if (type === "docx") {
    if (data.byteLength > MAX_KNOWLEDGE_DOCX_BYTES) {
      throw new Error("DOCX file is too large to extract.");
    }
    const result = await mammoth.extractRawText({ buffer: data });
    return [{ text: normalizeText(result.value) }];
  }

  return [{ text: normalizeText(data.toString("utf8")) }];
}

export async function extractKnowledgePages(
  attachment: FileAttachment,
): Promise<ExtractedKnowledgePage[]> {
  const decoded = decodeDataUrl(attachment.dataUrl);
  const mediaType = attachment.mediaType || decoded.mediaType;
  const type = getSupportedFileType(attachment.filename, mediaType);
  if (!type) throw new Error(`Unsupported file type: ${attachment.filename}`);
  return extractPages(type, decoded.data);
}

export function buildKnowledgeChunks(
  documentId: string,
  filename: string,
  mediaType: string,
  pages: ExtractedKnowledgePage[],
  options?: ChunkOptions,
): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [];
  let totalChars = 0;
  for (const page of pages) {
    for (const text of chunkText(page.text, options)) {
      if (totalChars >= MAX_KNOWLEDGE_DOCUMENT_CHARS) break;
      const remaining = MAX_KNOWLEDGE_DOCUMENT_CHARS - totalChars;
      const boundedText = text.slice(0, remaining).trim();
      if (!boundedText) break;
      const chunkHash = hash(boundedText);
      chunks.push({
        id: `${documentId}-${chunkHash.slice(0, 16)}-${chunks.length}`,
        documentId,
        filename,
        mediaType,
        text: boundedText,
        chunkIndex: chunks.length,
        hash: chunkHash,
        ...(page.page !== undefined ? { page: page.page } : {}),
      });
      totalChars += boundedText.length;
    }
    if (totalChars >= MAX_KNOWLEDGE_DOCUMENT_CHARS) break;
  }
  return dedupeChunks(chunks);
}

export async function ingestAttachment(
  attachment: FileAttachment,
): Promise<KnowledgeDocument> {
  const decoded = decodeDataUrl(attachment.dataUrl);
  const mediaType = attachment.mediaType || decoded.mediaType;
  const type = getSupportedFileType(attachment.filename, mediaType);
  if (!type) throw new Error(`Unsupported file type: ${attachment.filename}`);

  const pages = await extractPages(type, decoded.data);
  const id = hash(decoded.data).slice(0, 32);
  const now = Date.now();
  return {
    id,
    filename: attachment.filename,
    mediaType,
    byteSize: decoded.data.byteLength,
    hash: hash(decoded.data),
    createdAt: now,
    updatedAt: now,
    chunks: buildKnowledgeChunks(id, attachment.filename, mediaType, pages),
  };
}

export async function ingestAttachments(
  attachments: FileAttachment[],
): Promise<KnowledgeDocument[]> {
  const documents = await Promise.all(attachments.map(ingestAttachment));
  const seen = new Set<string>();
  return documents.filter((document) => {
    if (seen.has(document.hash)) return false;
    seen.add(document.hash);
    return true;
  });
}
