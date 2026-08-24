import { describe, expect, it } from "vitest";
import { searchKnowledge } from "@/lib/knowledge/search";
import type { KnowledgeChunk } from "@/lib/knowledge/types";

function chunk(
  text: string,
  filename = "manual.txt",
  chunkIndex = 0,
): KnowledgeChunk {
  return {
    id: `${filename}-${chunkIndex}`,
    documentId: filename,
    filename,
    mediaType: "text/plain",
    text,
    chunkIndex,
    hash: `${filename}-${chunkIndex}`,
  };
}

describe("knowledge-search", () => {
  it("recalls exact English and Russian terms", () => {
    const results = searchKnowledge("пропускной режим", [
      chunk("Правила регулируют пропускной режим академии."),
      chunk(
        "The library lending policy is updated each year.",
        "library.txt",
        1,
      ),
    ]);

    expect(results[0]?.text).toContain("пропускной режим");
  });

  it("rewards phrases and filename/title matches", () => {
    const results = searchKnowledge("library access", [
      chunk("General information about campus services.", "library-access.txt"),
      chunk("Library access requires an active card.", "other.txt", 1),
    ]);

    expect(results[0]?.filename).toBe("library-access.txt");
  });

  it("caps results and handles an empty index", () => {
    const chunks = Array.from({ length: 10 }, (_, index) =>
      chunk(`policy access item ${index}`, `file-${index}.txt`, index),
    );
    expect(searchKnowledge("policy access", chunks, { topK: 3 })).toHaveLength(
      3,
    );
    expect(searchKnowledge("anything", [])).toEqual([]);
  });
});
