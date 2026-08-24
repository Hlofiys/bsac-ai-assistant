import type {
  KnowledgeChunk,
  KnowledgeIndex,
  KnowledgeSearchResult,
} from "@/lib/knowledge/types";

export const DEFAULT_KNOWLEDGE_TOP_K = 5;
export const MAX_KNOWLEDGE_TOP_K = 20;

export type KnowledgeSearchOptions = {
  topK?: number;
  limit?: number;
};

function tokens(value: string): string[] {
  return value.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function normalized(value: string): string {
  return value
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function bigrams(value: string): string[] {
  const terms = tokens(value);
  return terms.slice(0, -1).map((term, index) => `${term} ${terms[index + 1]}`);
}

function scoreChunk(query: string, chunk: KnowledgeChunk): number {
  const queryTerms = tokens(query);
  const text = normalized(chunk.text);
  const title = normalized(chunk.title ?? chunk.filename);
  const textTerms = tokens(chunk.text);
  const titleTerms = tokens(chunk.title ?? chunk.filename);
  const termCounts = new Map<string, number>();
  for (const term of textTerms) {
    termCounts.set(term, (termCounts.get(term) ?? 0) + 1);
  }

  let score = 0;
  for (const term of queryTerms) {
    score += (termCounts.get(term) ?? 0) * 3;
    if (titleTerms.includes(term)) score += 5;
  }

  const queryPhrase = normalized(query);
  if (queryPhrase.length > 0 && text.includes(queryPhrase)) score += 12;

  const textBigrams = new Set(bigrams(chunk.text));
  for (const pair of bigrams(query)) {
    if (textBigrams.has(pair)) score += 6;
  }

  if (queryPhrase.length > 0 && title.includes(queryPhrase)) score += 10;
  const titleBigrams = new Set(bigrams(chunk.title ?? chunk.filename));
  for (const pair of bigrams(query)) {
    if (titleBigrams.has(pair)) score += 4;
  }
  return score;
}

function resolveSearchArguments(
  first: string | readonly KnowledgeChunk[],
  second: string | readonly KnowledgeChunk[],
): { query: string; chunks: readonly KnowledgeChunk[] } {
  return typeof first === "string"
    ? { query: first, chunks: second as readonly KnowledgeChunk[] }
    : { query: second as string, chunks: first };
}

export function searchKnowledge(
  query: string,
  chunks: readonly KnowledgeChunk[],
  options?: KnowledgeSearchOptions,
): KnowledgeSearchResult[];
export function searchKnowledge(
  chunks: readonly KnowledgeChunk[],
  query: string,
  options?: KnowledgeSearchOptions,
): KnowledgeSearchResult[];
export function searchKnowledge(
  first: string | readonly KnowledgeChunk[],
  second: string | readonly KnowledgeChunk[],
  options: KnowledgeSearchOptions = {},
): KnowledgeSearchResult[] {
  const { query, chunks } = resolveSearchArguments(first, second);
  if (!query.trim() || chunks.length === 0) return [];

  const requested = options.topK ?? options.limit ?? DEFAULT_KNOWLEDGE_TOP_K;
  const topK = Math.max(
    0,
    Math.min(MAX_KNOWLEDGE_TOP_K, Math.floor(requested)),
  );

  return chunks
    .map((chunk) => ({ ...chunk, score: scoreChunk(query, chunk) }))
    .filter((chunk) => chunk.score > 0)
    .sort(
      (left, right) =>
        right.score - left.score || left.chunkIndex - right.chunkIndex,
    )
    .slice(0, topK);
}

export function searchKnowledgeIndex(
  query: string,
  index: KnowledgeIndex,
  options?: KnowledgeSearchOptions,
): KnowledgeSearchResult[] {
  return searchKnowledge(
    query,
    index.documents.flatMap((document) => document.chunks),
    options,
  );
}

export const searchKnowledgeBase = searchKnowledgeIndex;
