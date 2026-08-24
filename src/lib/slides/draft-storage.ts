import { pptxDeckSchema, type PptxDeck } from "@/lib/validation/slides-schema";

export const SLIDE_DRAFT_STORAGE_KEY = "bsac-slide-deck-draft";

const DRAFT_SAVE_DEBOUNCE_MS = 300;

let pendingDeck: PptxDeck | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function getStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** Save a validated deck immediately. Returns false when browser storage is unavailable. */
export function saveDraft(deck: PptxDeck): boolean {
  const parsed = pptxDeckSchema.safeParse(deck);
  if (!parsed.success) return false;

  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.setItem(SLIDE_DRAFT_STORAGE_KEY, JSON.stringify(parsed.data));
    return true;
  } catch {
    return false;
  }
}

/** Schedule a validated deck write so typing in the editor does not write on every keystroke. */
export function scheduleDraftSave(
  deck: PptxDeck,
  delayMs = DRAFT_SAVE_DEBOUNCE_MS,
): void {
  pendingDeck = deck;
  if (saveTimer !== null) clearTimeout(saveTimer);

  saveTimer = setTimeout(() => {
    const deckToSave = pendingDeck;
    pendingDeck = null;
    saveTimer = null;
    if (deckToSave) saveDraft(deckToSave);
  }, delayMs);
}

/** Flush a scheduled write before a dialog or page is closed. */
export function flushDraftSave(): void {
  if (saveTimer !== null) clearTimeout(saveTimer);
  saveTimer = null;

  const deckToSave = pendingDeck;
  pendingDeck = null;
  if (deckToSave) saveDraft(deckToSave);
}

/** Load and validate the saved deck. Corrupt or outdated data is discarded. */
export function loadDraft(): PptxDeck | null {
  const storage = getStorage();
  if (!storage) return null;

  let raw: string | null;
  try {
    raw = storage.getItem(SLIDE_DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }

  if (!raw) return null;

  try {
    const parsed = pptxDeckSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      storage.removeItem(SLIDE_DRAFT_STORAGE_KEY);
      return null;
    }
    return parsed.data;
  } catch {
    try {
      storage.removeItem(SLIDE_DRAFT_STORAGE_KEY);
    } catch {
      // Storage can be unavailable between the read and cleanup.
    }
    return null;
  }
}

export function clearDraft(): void {
  if (saveTimer !== null) clearTimeout(saveTimer);
  saveTimer = null;
  pendingDeck = null;

  const storage = getStorage();
  if (!storage) return;

  try {
    storage.removeItem(SLIDE_DRAFT_STORAGE_KEY);
  } catch {
    // Ignore quota and privacy-mode storage errors.
  }
}
