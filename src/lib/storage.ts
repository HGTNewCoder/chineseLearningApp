import type { CustomDeck } from './decks';
import type { FlashcardFront } from './flashcards';
import type { Card } from './srs';

export interface Settings {
  /** Hanzi Writer stroke-matching leniency; higher is more forgiving. */
  leniency: number;
  /** Highlight the correct stroke after this many misses in practice (false = never). */
  hintAfterMisses: number | false;
  showGrid: boolean;
  /** Words to review or learn per day. */
  dailyGoal: number;
  /** Side shown first on flashcards. */
  flashcardFront: FlashcardFront;
}

export interface LessonProgress {
  completedWordIds: string[];
}

export interface AppState {
  version: 1;
  srs: Record<string, Card>;
  lessons: Record<string, LessonProgress>;
  settings: Settings;
  /** Custom flashcard decks by id. They're the user's own content, so resetting progress keeps them. */
  decks: Record<string, CustomDeck>;
  /** Words reviewed or learned per local day (YYYY-MM-DD). */
  activity: Record<string, number>;
  /** When settings last changed (ms), for last-write-wins sync. */
  settingsUpdatedAt: number;
  /** When progress was last reset (ms); older data from other devices is discarded. */
  resetAt: number;
  /** Owner of the snapshot. Also identifies the owner of a legacy, unscoped save. */
  syncedUserId: string | null;
}

export const STORAGE_KEY = 'hanzi-trainer:v1';

export const DEFAULT_SETTINGS: Settings = {
  leniency: 1,
  hintAfterMisses: 3,
  showGrid: true,
  dailyGoal: 10,
  flashcardFront: 'hanzi',
};

export const createInitialState = (): AppState => ({
  version: 1,
  srs: {},
  lessons: {},
  settings: { ...DEFAULT_SETTINGS },
  decks: {},
  activity: {},
  settingsUpdatedAt: 0,
  resetAt: 0,
  syncedUserId: null,
});

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

// Used when localStorage is unavailable (private mode, blocked site data).
const memory = new Map<string, string>();
const memoryStore: KeyValueStore = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
};

function defaultStore(): KeyValueStore {
  try {
    const store = window.localStorage;
    const probe = `${STORAGE_KEY}:probe`;
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    return memoryStore;
  }
}

const progressKey = (userId: string | null) => userId ? `${STORAGE_KEY}:account:${userId}` : `${STORAGE_KEY}:guest`;

export function loadState(store: KeyValueStore = defaultStore(), userId: string | null = null): AppState {
  const initial = { ...createInitialState(), syncedUserId: userId };
  try {
    // Leave the legacy key intact so opening the app signed out cannot overwrite a legacy account save.
    const raw = store.getItem(progressKey(userId)) ?? store.getItem(STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (parsed?.version !== 1 || (parsed.syncedUserId ?? null) !== userId) return initial;
    // Fields added after the first release fall back to their defaults.
    return {
      ...initial,
      ...parsed,
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
    };
  } catch {
    return initial;
  }
}

export function saveState(state: AppState, store: KeyValueStore = defaultStore()): boolean {
  try {
    store.setItem(progressKey(state.syncedUserId), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
