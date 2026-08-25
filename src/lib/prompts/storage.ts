import "server-only";

import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { createSeedPrompts } from "@/lib/prompts/seed";
import type {
  PromptEntry,
  PromptIndex,
  PromptInput,
  PromptLocale,
} from "@/lib/prompts/types";

const INDEX_FILENAME = "index.json";

function defaultDataDir(): string {
  return process.env.PROMPTS_DATA_DIR?.trim() || "./data/prompts";
}

function emptyIndex(): PromptIndex {
  return { version: 1, prompts: [] };
}

export class PromptStorage {
  readonly dataDir: string;
  private readonly indexPath: string;
  private writeQueue: Promise<void> = Promise.resolve();
  private cachedPrompts: PromptEntry[] | null = null;

  constructor(dataDir = defaultDataDir()) {
    this.dataDir = path.resolve(dataDir);
    this.indexPath = path.join(this.dataDir, INDEX_FILENAME);
  }

  private async ensureDirectory(): Promise<void> {
    await mkdir(this.dataDir, { recursive: true, mode: 0o770 });
  }

  private async writeIndex(index: PromptIndex): Promise<void> {
    await this.ensureDirectory();
    const temporaryPath = `${this.indexPath}.${process.pid}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(index), {
      encoding: "utf8",
      mode: 0o660,
    });
    await rename(temporaryPath, this.indexPath);
  }

  private async readIndex(): Promise<PromptIndex> {
    await this.ensureDirectory();
    try {
      const raw = await readFile(this.indexPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PromptIndex>;
      if (parsed.version !== 1 || !Array.isArray(parsed.prompts)) {
        return emptyIndex();
      }
      return {
        version: 1,
        prompts: parsed.prompts as PromptEntry[],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        const seeded: PromptIndex = { version: 1, prompts: createSeedPrompts() };
        await this.writeIndex(seeded);
        return seeded;
      }
      throw error;
    }
  }

  private async mutate(
    callback: (index: PromptIndex) => PromptIndex | Promise<PromptIndex>,
  ): Promise<PromptIndex> {
    let result: PromptIndex | undefined;
    const operation = this.writeQueue.then(async () => {
      const index = await this.readIndex();
      result = await callback(index);
      await this.writeIndex(result);
      this.cachedPrompts = null;
    });
    this.writeQueue = operation.catch(() => undefined);
    await operation;
    return result ?? emptyIndex();
  }

  async list(): Promise<PromptEntry[]> {
    if (this.cachedPrompts) return [...this.cachedPrompts];
    const index = await this.readIndex();
    const prompts = [...index.prompts].sort(
      (a, b) => b.updatedAt - a.updatedAt,
    );
    this.cachedPrompts = prompts;
    return [...prompts];
  }

  async listByLocale(locale: PromptLocale | null): Promise<PromptEntry[]> {
    const prompts = await this.list();
    if (!locale) return prompts;
    return prompts.filter((prompt) => !prompt.locale || prompt.locale === locale);
  }

  async get(id: string): Promise<PromptEntry | null> {
    const index = await this.readIndex();
    return index.prompts.find((prompt) => prompt.id === id) ?? null;
  }

  async upsert(input: PromptInput, id?: string): Promise<PromptEntry> {
    const now = Date.now();
    const normalized: PromptEntry = {
      id: id?.trim() || randomUUID(),
      title: input.title.trim(),
      prompt: input.prompt,
      description: input.description?.trim() || undefined,
      category: input.category.trim(),
      locale: input.locale,
      createdAt: now,
      updatedAt: now,
    };

    await this.mutate((current) => {
      const existing = current.prompts.find(
        (prompt) => prompt.id === normalized.id,
      );
      if (existing) {
        normalized.createdAt = existing.createdAt;
      }
      const prompts = existing
        ? current.prompts.map((prompt) =>
            prompt.id === existing.id ? normalized : prompt,
          )
        : [...current.prompts, normalized];
      return { version: 1, prompts };
    });

    return normalized;
  }

  async delete(id: string): Promise<boolean> {
    let deleted = false;
    await this.mutate((current) => {
      const prompts = current.prompts.filter((prompt) => {
        const keep = prompt.id !== id;
        if (!keep) deleted = true;
        return keep;
      });
      return { version: 1, prompts };
    });
    return deleted;
  }

  async clear(): Promise<void> {
    await rm(this.dataDir, { recursive: true, force: true });
  }
}

let singleton: PromptStorage | null = null;
let singletonDir: string | null = null;

export function createPromptStorage(dataDir = defaultDataDir()): PromptStorage {
  return new PromptStorage(dataDir);
}

export function getPromptStorage(): PromptStorage {
  const dataDir = defaultDataDir();
  if (!singleton || singletonDir !== dataDir) {
    singleton = new PromptStorage(dataDir);
    singletonDir = dataDir;
  }
  return singleton;
}