/**
 * A vocabulary word. The field names come from Chinese, the first language; Korean words use the
 * same shape so both share decks, search and flashcards.
 */
export interface Word {
  id: string;
  /** The word itself: characters or Hangul. */
  hanzi: string;
  /** Pinyin or romanization. */
  pinyin: string;
  english: string;
  /** HSK or TOPIK level. */
  hsk: number;
}

/** Lesson index entry; word details are loaded per level on demand. */
export interface Lesson {
  id: string;
  title: string;
  hsk: number;
  /** 1-based position within its level. */
  number: number;
  /** Word ids: the hanzi, or `ko:` and the Hangul. */
  wordIds: string[];
}
