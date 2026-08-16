export const DECK_THEME_IDS = [
  "modern-dark",
  "modern-light",
  "official-dark",
  "official-light",
  "vibrant",
] as const;

export type DeckThemeId = (typeof DECK_THEME_IDS)[number];

export type DeckTheme = {
  id: DeckThemeId;
  mode: "dark" | "light";
  font: string;
  headingFont: string;
  bg: string;
  panel: string;
  onPanel: string;
  text: string;
  body: string;
  muted: string;
  faint: string;
  accents: string[];
  titleBg?: string;
  titleFg?: string;
  deco: boolean;
  cardBordered: boolean;
  marker: string;
};

export const DECK_THEMES: Record<DeckThemeId, DeckTheme> = {
  "modern-dark": {
    id: "modern-dark",
    mode: "dark",
    font: "Segoe UI",
    headingFont: "Segoe UI",
    bg: "0B1220",
    panel: "1C2737",
    onPanel: "F1F5F9",
    text: "F1F5F9",
    body: "D3DAE4",
    muted: "94A3B8",
    faint: "475569",
    accents: ["2563EB", "06B6D4", "8B5CF6", "F43F5E", "F59E0B", "10B981"],
    deco: true,
    cardBordered: true,
    marker: "25AA",
  },
  "modern-light": {
    id: "modern-light",
    mode: "light",
    font: "Segoe UI",
    headingFont: "Segoe UI",
    bg: "FFFFFF",
    panel: "F1F5F9",
    onPanel: "0F172A",
    text: "0F172A",
    body: "334155",
    muted: "64748B",
    faint: "94A3B8",
    accents: ["2563EB", "0D9488", "7C3AED", "E11D48", "D97706", "16A34A"],
    deco: true,
    cardBordered: true,
    marker: "25AA",
  },
  "official-dark": {
    id: "official-dark",
    mode: "dark",
    font: "Segoe UI",
    headingFont: "Georgia",
    bg: "0E1420",
    panel: "192434",
    onPanel: "F5F7FA",
    text: "F5F7FA",
    body: "CDD5E0",
    muted: "8A97A8",
    faint: "566273",
    accents: ["2563EB", "60A5FA", "1F4E79", "0F5C9E"],
    deco: false,
    cardBordered: false,
    marker: "2013",
  },
  "official-light": {
    id: "official-light",
    mode: "light",
    font: "Segoe UI",
    headingFont: "Georgia",
    bg: "FFFFFF",
    panel: "F6F8FB",
    onPanel: "16233B",
    text: "16233B",
    body: "3A4A63",
    muted: "5F6F85",
    faint: "A5B1C2",
    accents: ["1D4ED8", "0F5C9E", "2563EB", "3E5C76"],
    deco: false,
    cardBordered: false,
    marker: "2013",
  },
  vibrant: {
    id: "vibrant",
    mode: "light",
    font: "Segoe UI",
    headingFont: "Segoe UI",
    bg: "FFFFFF",
    panel: "FFF7ED",
    onPanel: "1A2029",
    text: "1A2029",
    body: "3B4451",
    muted: "6B7280",
    faint: "B4BAC4",
    accents: ["FF2E63", "08D9D6", "FF9F1C", "9B5DE5", "16A34A", "3B82F6"],
    titleBg: "1A2029",
    titleFg: "FFFFFF",
    deco: true,
    cardBordered: true,
    marker: "25B8",
  },
};

export function getDeckTheme(
  id: DeckThemeId | string | null | undefined,
): DeckTheme {
  if (id && id in DECK_THEMES) {
    return DECK_THEMES[id as DeckThemeId];
  }
  return DECK_THEMES["modern-dark"];
}

/**
 * Small per-deck design variation so two generations never look
 * identical, even when the model picks the same layouts. Seeded from
 * the deck content, so preview and PowerPoint stay consistent.
 */
export type DeckVariation = {
  accentOffset: number;
  marker: string;
  cardRadius: number;
  contentCard: boolean;
  twoColumnStyle: "bars" | "numbers";
  statStyle: "bordered" | "filled";
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function computeVariation(deckSeed: string): DeckVariation {
  const rnd = mulberry32(hashString(deckSeed));
  const markers = ["25AA", "2022", "25B8", "25CF"];
  return {
    accentOffset: Math.floor(rnd() * 6),
    marker: markers[Math.floor(rnd() * markers.length)] ?? "25AA",
    cardRadius: [0.08, 0.14, 0.2][Math.floor(rnd() * 3)] ?? 0.12,
    contentCard: rnd() < 0.5,
    twoColumnStyle: rnd() < 0.5 ? "bars" : "numbers",
    statStyle: rnd() < 0.5 ? "bordered" : "filled",
  };
}

export function deckSeedOf(deck: {
  title: string;
  slides: { layout?: string; title?: string }[];
}): string {
  return `${deck.title}|${deck.slides
    .map((slide) => `${slide.layout ?? "content"}:${slide.title ?? ""}`)
    .join("|")}`;
}
