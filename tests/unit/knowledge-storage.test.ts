import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createKnowledgeStorage } from "@/lib/knowledge/storage";
import type { KnowledgeDocument } from "@/lib/knowledge/types";

let directory = "";

function makeDocument(id: string, filename = `${id}.txt`): KnowledgeDocument {
  return {
    id,
    filename,
    mediaType: "text/plain",
    byteSize: 10,
    hash: `hash-${id}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    chunks: [
      {
        id: `${id}-chunk`,
        documentId: id,
        filename,
        mediaType: "text/plain",
        text: `Text for ${id}`,
        chunkIndex: 0,
        hash: `chunk-${id}`,
      },
    ],
  };
}

afterEach(async () => {
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = "";
});

describe("knowledge-storage", () => {
  it("adds, lists, deletes, and reindexes documents", async () => {
    directory = await mkdtemp(join(tmpdir(), "bsac-kb-"));
    const storage = createKnowledgeStorage(directory);
    await storage.addDocument(makeDocument("one"));
    await storage.addDocument(makeDocument("two"));

    expect(await storage.listDocuments()).toHaveLength(2);
    expect((await storage.listSummaries())[0]?.chunkCount).toBe(1);
    expect(await storage.getChunks()).toHaveLength(2);
    expect(await storage.deleteDocument("one")).toBe(true);
    expect(await storage.listDocuments()).toHaveLength(1);
    expect(await storage.reindex()).toHaveLength(1);
  });

  it("deduplicates documents with the same content hash", async () => {
    directory = await mkdtemp(join(tmpdir(), "bsac-kb-"));
    const storage = createKnowledgeStorage(directory);
    await storage.addDocument(makeDocument("one"));
    await storage.addDocument({ ...makeDocument("two"), hash: "hash-one" });

    expect(await storage.listDocuments()).toHaveLength(1);
  });
});
