import "server-only";

import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  KnowledgeChunk,
  KnowledgeDocument,
  KnowledgeDocumentSummary,
  KnowledgeIndex,
} from "@/lib/knowledge/types";

const INDEX_FILENAME = "index.json";

function defaultDataDir(): string {
  return process.env.KNOWLEDGE_DATA_DIR?.trim() || "./data/knowledge";
}

function emptyIndex(): KnowledgeIndex {
  return { version: 1, documents: [] };
}

function toSummary(document: KnowledgeDocument): KnowledgeDocumentSummary {
  const { chunks, ...metadata } = document;
  return { ...metadata, chunkCount: chunks.length };
}

function normalizeDocument(document: KnowledgeDocument): KnowledgeDocument {
  const seen = new Set<string>();
  const chunks = document.chunks
    .filter((chunk) => {
      const key = chunk.text.toLocaleLowerCase().replace(/\s+/g, " ").trim();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((chunk, index) => ({ ...chunk, chunkIndex: index }));
  return { ...document, chunks, updatedAt: document.updatedAt || Date.now() };
}

export type KnowledgeDocumentInput = Omit<KnowledgeDocument, "chunks"> & {
  chunks?: KnowledgeChunk[];
};

export class KnowledgeStorage {
  readonly dataDir: string;
  private readonly indexPath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(dataDir = defaultDataDir()) {
    this.dataDir = path.resolve(dataDir);
    this.indexPath = path.join(this.dataDir, INDEX_FILENAME);
  }

  private async ensureDirectory(): Promise<void> {
    await mkdir(this.dataDir, { recursive: true, mode: 0o770 });
  }

  private async readIndex(): Promise<KnowledgeIndex> {
    await this.ensureDirectory();
    try {
      const raw = await readFile(this.indexPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<KnowledgeIndex>;
      if (parsed.version !== 1 || !Array.isArray(parsed.documents)) {
        return emptyIndex();
      }
      return {
        version: 1,
        documents: parsed.documents as KnowledgeDocument[],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return emptyIndex();
      }
      throw error;
    }
  }

  private async writeIndex(index: KnowledgeIndex): Promise<void> {
    await this.ensureDirectory();
    const temporaryPath = `${this.indexPath}.${process.pid}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(index), {
      encoding: "utf8",
      mode: 0o660,
    });
    await rename(temporaryPath, this.indexPath);
  }

  private async mutate(
    callback: (
      index: KnowledgeIndex,
    ) => KnowledgeIndex | Promise<KnowledgeIndex>,
  ): Promise<KnowledgeIndex> {
    let result: KnowledgeIndex | undefined;
    const operation = this.writeQueue.then(async () => {
      const index = await this.readIndex();
      result = await callback(index);
      await this.writeIndex(result);
    });
    this.writeQueue = operation.catch(() => undefined);
    await operation;
    return result ?? emptyIndex();
  }

  async getIndex(): Promise<KnowledgeIndex> {
    return this.readIndex();
  }

  async listDocuments(): Promise<KnowledgeDocument[]> {
    const index = await this.readIndex();
    return [...index.documents].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async list(): Promise<KnowledgeDocument[]> {
    return this.listDocuments();
  }

  async listSummaries(): Promise<KnowledgeDocumentSummary[]> {
    const documents = await this.listDocuments();
    return documents.map(toSummary);
  }

  async getDocument(id: string): Promise<KnowledgeDocument | null> {
    const index = await this.readIndex();
    return index.documents.find((document) => document.id === id) ?? null;
  }

  async getChunks(): Promise<KnowledgeChunk[]> {
    const documents = await this.listDocuments();
    return documents.flatMap((document) => document.chunks);
  }

  async addDocument(
    document: KnowledgeDocumentInput,
    chunks?: KnowledgeChunk[],
  ): Promise<KnowledgeDocument> {
    const normalized = normalizeDocument({
      ...document,
      chunks: chunks ?? document.chunks ?? [],
    });
    const index = await this.mutate((current) => {
      const existing = current.documents.find(
        (candidate) =>
          candidate.hash === normalized.hash || candidate.id === normalized.id,
      );
      if (existing) {
        normalized.createdAt = existing.createdAt;
      }
      const documents = existing
        ? current.documents.map((candidate) =>
            candidate.id === existing.id ? normalized : candidate,
          )
        : [...current.documents, normalized];
      return { version: 1, documents };
    });
    return (
      index.documents.find((candidate) => candidate.id === normalized.id) ??
      normalized
    );
  }

  async add(
    document: KnowledgeDocumentInput,
    chunks?: KnowledgeChunk[],
  ): Promise<KnowledgeDocument> {
    return this.addDocument(document, chunks);
  }

  async deleteDocument(id: string): Promise<boolean> {
    let deleted = false;
    await this.mutate((current) => {
      const documents = current.documents.filter((document) => {
        const keep = document.id !== id;
        if (!keep) deleted = true;
        return keep;
      });
      return { version: 1, documents };
    });
    return deleted;
  }

  async delete(id: string): Promise<boolean> {
    return this.deleteDocument(id);
  }

  async reindex(): Promise<KnowledgeDocument[]> {
    const index = await this.mutate((current) => {
      const seen = new Set<string>();
      const documents = current.documents.flatMap((document) => {
        if (seen.has(document.hash)) return [];
        seen.add(document.hash);
        return [normalizeDocument(document)];
      });
      return { version: 1, documents };
    });
    return [...index.documents].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async clear(): Promise<void> {
    await rm(this.dataDir, { recursive: true, force: true });
  }
}

let singleton: KnowledgeStorage | null = null;
let singletonDir: string | null = null;

export function createKnowledgeStorage(
  dataDir = defaultDataDir(),
): KnowledgeStorage {
  return new KnowledgeStorage(dataDir);
}

export function getKnowledgeStorage(): KnowledgeStorage {
  const dataDir = defaultDataDir();
  if (!singleton || singletonDir !== dataDir) {
    singleton = new KnowledgeStorage(dataDir);
    singletonDir = dataDir;
  }
  return singleton;
}
