import { afterEach, describe, expect, it } from "vitest";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPromptStorage } from "@/lib/prompts/storage";
import type { PromptInput } from "@/lib/prompts/types";

let directory = "";

function makeInput(id: string, locale?: PromptInput["locale"]): PromptInput {
  return {
    title: `Prompt ${id}`,
    prompt: `Prompt text for ${id}`,
    description: `Description ${id}`,
    category: "General",
    locale,
  };
}

async function emptyStorage(): Promise<ReturnType<typeof createPromptStorage>> {
  directory = await mkdtemp(join(tmpdir(), "bsac-prompts-"));
  await mkdir(directory, { recursive: true });
  await writeFile(
    join(directory, "index.json"),
    JSON.stringify({ version: 1, prompts: [] }),
  );
  return createPromptStorage(directory);
}

afterEach(async () => {
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = "";
});

describe("prompt-storage", () => {
  it("seeds the library on first run and persists it", async () => {
    directory = await mkdtemp(join(tmpdir(), "bsac-prompts-"));
    const storage = createPromptStorage(directory);

    const prompts = await storage.list();
    expect(prompts.length).toBeGreaterThan(0);

    const index = JSON.parse(
      await readFile(join(directory, "index.json"), "utf8"),
    ) as { prompts: unknown[] };
    expect(index.prompts).toHaveLength(prompts.length);
  });

  it("upserts, filters by locale, and deletes prompts", async () => {
    const storage = await emptyStorage();

    const created = await storage.upsert(makeInput("one", "ru"));
    const universal = await storage.upsert(makeInput("two"));
    await storage.upsert(makeInput("three", "en"));

    expect(await storage.list()).toHaveLength(3);
    expect((await storage.listByLocale("ru")).map((p) => p.id).sort()).toEqual(
      [created.id, universal.id].sort(),
    );
    expect(await storage.listByLocale("en")).toHaveLength(2);
    expect(await storage.listByLocale(null)).toHaveLength(3);

    const updated = await storage.upsert(
      { ...makeInput("one", "ru"), title: "Renamed" },
      created.id,
    );
    expect(updated.id).toBe(created.id);
    expect(updated.title).toBe("Renamed");
    expect(updated.createdAt).toBe(created.createdAt);
    expect(await storage.get(created.id)).toMatchObject({ title: "Renamed" });

    expect(await storage.delete(created.id)).toBe(true);
    expect(await storage.get(created.id)).toBeNull();
    expect(await storage.delete("missing")).toBe(false);
  });

  it("normalizes prompt input", async () => {
    const storage = await emptyStorage();

    const prompt = await storage.upsert({
      title: "  Title  ",
      prompt: "  Text  ",
      description: "   ",
      category: "  Category  ",
    });

    expect(prompt.title).toBe("Title");
    expect(prompt.prompt).toBe("  Text  ");
    expect(prompt.description).toBeUndefined();
    expect(prompt.category).toBe("Category");
    expect(prompt.locale).toBeUndefined();
  });
});
