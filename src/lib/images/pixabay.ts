import "server-only";

import { getServerEnv } from "@/lib/validation/env-schema";

export type PixabayImage = {
  url: string;
  caption?: string;
};

export type SearchPixabayOptions = {
  query: string;
  locale: "en" | "ru" | "be";
  signal?: AbortSignal;
};

const SEARCH_TIMEOUT_MS = 8000;
const IMAGE_MIN_WIDTH = 1200;

type PixabayResponse = {
  total?: number;
  hits?: {
    largeImageURL?: string;
    webformatURL?: string;
    tags?: string;
  }[];
};

function buildPixabayUrl(
  key: string,
  query: string,
  locale: "en" | "ru" | "be",
): string {
  const params = new URLSearchParams({
    key,
    q: query,
    image_type: "photo",
    orientation: "horizontal",
    min_width: String(IMAGE_MIN_WIDTH),
    safesearch: "true",
    per_page: "3",
    lang: locale === "en" ? "en" : "ru",
  });
  return `https://pixabay.com/api/?${params.toString()}`;
}

/**
 * Search Pixabay for a free stock photo matching a topic phrase.
 * Returns null when the API key is missing, the request fails,
 * or no matching photo was found. Never throws.
 */
export async function searchPixabayImage(
  options: SearchPixabayOptions,
): Promise<PixabayImage | null> {
  const { query, locale } = options;

  const env = getServerEnv();
  if (!env.PIXABAY_API_KEY) return null;

  const url = buildPixabayUrl(env.PIXABAY_API_KEY, query, locale);

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: options.signal ?? AbortSignal.timeout(SEARCH_TIMEOUT_MS),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        `[pixabay] search failed with status ${response.status} for "${query}"`,
      );
      return null;
    }

    const data = (await response.json()) as PixabayResponse;

    for (const hit of data.hits ?? []) {
      if (hit.largeImageURL) {
        return {
          url: hit.largeImageURL,
          caption: hit.tags?.split(",")[0]?.trim() || undefined,
        };
      }
    }

    return null;
  } catch (error) {
    console.error(`[pixabay] search error for "${query}":`, error);
    return null;
  }
}
