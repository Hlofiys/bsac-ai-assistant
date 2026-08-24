import { describe, expect, it } from "vitest";
import {
  buildKnowledgeChunks,
  chunkText,
  dedupeChunks,
} from "@/lib/knowledge/ingest";

describe("knowledge-ingest", () => {
  it("creates bounded overlapping chunks", () => {
    const chunks = chunkText("word ".repeat(300), {
      chunkSize: 100,
      overlap: 20,
    });

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 100)).toBe(true);
    expect(chunks[0]).toContain(chunks[1]?.slice(0, 10) ?? "");
  });

  it("preserves page metadata for PDF-style pages", () => {
    const chunks = buildKnowledgeChunks(
      "doc-1",
      "handbook.pdf",
      "application/pdf",
      [
        { text: "First page policy", page: 1 },
        { text: "Second page policy", page: 2 },
      ],
      { chunkSize: 100, overlap: 10 },
    );

    expect(chunks.map((chunk) => chunk.page)).toEqual([1, 2]);
  });

  it("deduplicates repeated chunks", () => {
    const chunks = [
      {
        id: "a",
        documentId: "doc",
        filename: "a.txt",
        mediaType: "text/plain",
        text: "Same text",
        chunkIndex: 0,
        hash: "old",
      },
      {
        id: "b",
        documentId: "doc",
        filename: "a.txt",
        mediaType: "text/plain",
        text: " same   text ",
        chunkIndex: 1,
        hash: "old-2",
      },
    ];

    expect(dedupeChunks(chunks)).toHaveLength(1);
  });
});
