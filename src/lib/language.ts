import { useSyncExternalStore } from 'react';

/**
 * The app teaches more than one language. Chinese was first, so its review cards and lesson
 * ids are plain (a word's hanzi, `hsk1-1`). Every other language prefixes its ids with
 * `<code>:` (for example `ko:ㅏ`, `ko:vowels`). That keeps all progress in one state object,
 * so local storage, merging and cloud sync work unchanged and old saves need no migration.
 */
export type Language = 'zh' | 'ko';

export const LANGUAGES: Language[] = ['zh', 'ko'];

export const LANGUAGE_INFO: Record<Language, { name: string; native: string; glyph: string; lang: string }> = {
  zh: { name: 'Chinese', native: '中文', glyph: '中', lang: 'zh-Hans' },
  ko: { name: 'Korean', native: '한국어', glyph: '한', lang: 'ko' },
};

export const KO_PREFIX = 'ko:';

/** The word itself, without the language prefix of its id. */
export const textOfId = (id: string) => id.replace(/^(ko|zh):/, '');

export const isLanguage = (value: unknown): value is Language => value === 'zh' || value === 'ko';

/** Which language a review card or lesson id belongs to. */
export const languageOfId = (id: string): Language => (id.startsWith(KO_PREFIX) ? 'ko' : 'zh');

/** A card from the Chinese course (`zh:学生`). Plain ids are characters the learner writes. */
export const isCourseId = (id: string) => id.startsWith('zh:');

const pick = <T,>(record: Record<string, T>, keep: (id: string) => boolean): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([id]) => keep(id)));

/** Chinese words learned by writing them, without the cards of the Chinese course. */
export const writingCards = <T,>(record: Record<string, T>) => pick(record, (id) => languageOfId(id) === 'zh' && !isCourseId(id));
/** The words and patterns of the Chinese course. */
export const courseCards = <T,>(record: Record<string, T>) => pick(record, isCourseId);

/** Only the entries of `record` whose ids belong to `language`. */
export function forLanguage<T>(record: Record<string, T>, language: Language): Record<string, T> {
  return pick(record, (id) => languageOfId(id) === language);
}

/** The language a path belongs to: `/ko/...` is Korean, `/zh/...` Chinese, shared pages have none. */
export function languageOfPath(pathname: string): Language | null {
  const first = pathname.split('/')[1];
  return isLanguage(first) ? first : null;
}

const KEY = 'hanzi-trainer:language';

function read(): Language | null {
  try {
    const raw = localStorage.getItem(KEY);
    return isLanguage(raw) ? raw : null;
  } catch {
    return null;
  }
}

let current: Language | null = read();
const listeners = new Set<() => void>();

/** The language the learner picked last, or null on a first visit. Per device, never synced. */
export const getLastLanguage = (): Language | null => current;

export function setLastLanguage(next: Language): void {
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Storage blocked: remember it for this visit only.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLastLanguage(): Language | null {
  return useSyncExternalStore(subscribe, getLastLanguage, () => null);
}
