#!/usr/bin/env node
/**
 * Offline knowledge-base ingest for the books/ folder.
 *
 * Reads PDFs directly from disk (no HTTP upload limits), extracts text with
 * unpdf (the same library the app uses), chunks it with the same parameters
 * as src/lib/knowledge/ingest.ts (1_200 chars, 200 overlap, 400_000 char
 * cap per document), and writes data/knowledge/index.json in the exact
 * KnowledgeIndex format read by KnowledgeStorage.
 *
 * Usage:  node scripts/ingest-books.mjs [books-dir] [data-dir]
 */

import { createHash } from "node:crypto";
import { readFile, readdir, writeFile, rename, mkdir } from "node:fs/promises";
import path from "node:path";
import { extractText } from "unpdf";

const CHUNK_SIZE = 1_200;
const CHUNK_OVERLAP = 200;
const MAX_DOCUMENT_CHARS = 400_000;

const BOOKS_DIR = path.resolve(process.argv[2] ?? "books");
const DATA_DIR = path.resolve(process.argv[3] ?? "data/knowledge");
const INDEX_PATH = path.join(DATA_DIR, "index.json");

function hash(value) {
  return createHash("sha256").update(value).digest("hex");
}

function normalizeText(text) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\0/g, "")
    .trim();
}

function findChunkEnd(text, start, desiredEnd) {
  if (desiredEnd >= text.length) return text.length;
  const boundary = Math.max(start + 1, text.lastIndexOf(" ", desiredEnd));
  return boundary > start + Math.floor((desiredEnd - start) * 0.5)
    ? boundary
    : desiredEnd;
}

function chunkText(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  const chunks = [];
  let start = 0;
  while (start < normalized.length) {
    const end = findChunkEnd(normalized, start, start + CHUNK_SIZE);
    const chunk = normalized.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    if (end >= normalized.length) break;
    let nextStart = Math.max(start + 1, end - CHUNK_OVERLAP);
    while (nextStart < normalized.length && /\s/.test(normalized[nextStart])) {
      nextStart += 1;
    }
    start = nextStart;
  }
  return chunks;
}

function dedupeChunks(chunks) {
  const seen = new Set();
  const result = [];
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

function buildChunks(documentId, filename, pages) {
  const chunks = [];
  let totalChars = 0;
  for (const page of pages) {
    for (const text of chunkText(page.text)) {
      if (totalChars >= MAX_DOCUMENT_CHARS) break;
      const remaining = MAX_DOCUMENT_CHARS - totalChars;
      const boundedText = text.slice(0, remaining).trim();
      if (!boundedText) break;
      const chunkHash = hash(boundedText);
      chunks.push({
        id: `${documentId}-${chunkHash.slice(0, 16)}-${chunks.length}`,
        documentId,
        filename,
        mediaType: "application/pdf",
        text: boundedText,
        chunkIndex: chunks.length,
        hash: chunkHash,
        ...(page.page !== undefined ? { page: page.page } : {}),
      });
      totalChars += boundedText.length;
    }
    if (totalChars >= MAX_DOCUMENT_CHARS) break;
  }
  return dedupeChunks(chunks);
}

async function readIndex() {
  try {
    const raw = await readFile(INDEX_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed.version === 1 && Array.isArray(parsed.documents)) {
      return parsed;
    }
  } catch {}
  return { version: 1, documents: [] };
}

async function writeIndex(index) {
  await mkdir(DATA_DIR, { recursive: true, mode: 0o770 });
  const tempPath = `${INDEX_PATH}.${process.pid}.tmp`;
  await writeFile(tempPath, JSON.stringify(index), {
    encoding: "utf8",
    mode: 0o660,
  });
  await rename(tempPath, INDEX_PATH);
}

async function ingestFile(file) {
  const data = await readFile(path.join(BOOKS_DIR, file));
  const result = await extractText(new Uint8Array(data), {
    mergePages: false,
  });
  const pages = (Array.isArray(result.text) ? result.text : [result.text]).map(
    (text, index) => ({ text: normalizeText(text), page: index + 1 }),
  );
  const id = hash(data).slice(0, 32);
  const now = Date.now();
  const filename = file;
  return {
    id,
    filename,
    mediaType: "application/pdf",
    byteSize: data.byteLength,
    hash: hash(data),
    createdAt: now,
    updatedAt: now,
    chunks: buildChunks(id, filename, pages),
  };
}

async function main() {
  const files = (await readdir(BOOKS_DIR)).filter((f) =>
    f.toLowerCase().endsWith(".pdf"),
  );
  if (files.length === 0) {
    console.log("No PDFs to ingest in", BOOKS_DIR);
    return;
  }

  const index = await readIndex();
  let added = 0;
  let replaced = 0;
  let skipped = 0;

  for (const file of files) {
    try {
      const document = await ingestFile(file);
      const existing = index.documents.find(
        (candidate) =>
          candidate.hash === document.hash || candidate.id === document.id,
      );
      if (existing) {
        document.createdAt = existing.createdAt;
        index.documents = index.documents.map((candidate) =>
          candidate.id === existing.id ? document : candidate,
        );
        replaced += 1;
      } else {
        index.documents.push(document);
        added += 1;
      }
      console.log(
        `ok    ${file}\n      -> ${document.filename} (${document.chunks.length} chunks, ${document.byteSize} bytes)`,
      );
    } catch (error) {
      skipped += 1;
      console.error(`skip  ${file}: ${error.message}`);
    }
  }

  index.documents.sort((a, b) => b.updatedAt - a.updatedAt);
  await writeIndex(index);
  const totalChunks = index.documents.reduce(
    (sum, document) => sum + document.chunks.length,
    0,
  );
  console.log(
    `\nDone: ${added} added, ${replaced} replaced, ${skipped} skipped. ` +
      `Index now has ${index.documents.length} documents, ${totalChunks} chunks -> ${INDEX_PATH}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
