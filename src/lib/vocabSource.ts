import type { Language } from './language';
import type { Lesson, Word } from './types';

type Details = Map<string, Word>;

/**
 * A word list split into levels and lessons of about ten words. Only the ids are bundled; pinyin or
 * romanization and English are fetched per level when needed.
 */
export interface VocabSource {
  language: Language;
  /** Levels offered for browsing. Words in other levels still load (see `levelOf`). */
  levels: number[];
  levelName: (level: number) => string;
  lessons: Lesson[];
  lessonsForLevel: (level: number) => Lesson[];
  getLesson: (id: string) => Lesson | undefined;
  getNextLesson: (id: string) => Lesson | undefined;
  /** Undefined when the word isn't in any list. */
  levelOf: (wordId: string) => number | undefined;
  loadLevel: (level: number) => Promise<Details>;
  /** Details for the given word ids; unknown ids are left out. */
  loadWords: (ids: string[]) => Promise<Record<string, Word>>;
}

interface Options {
  language: Language;
  levelName: (level: number) => string;
  lessons: Lesson[];
  /** Word ids that are kept but not taught, by level. */
  extra?: Record<number, string[]>;
  /** File name in public/vocab/, without `.json`. */
  file: (level: number) => string;
  /** Levels whose details are part of the app instead of a file. */
  builtIn?: Record<number, () => Word[]>;
}

export function createVocab({ language, levelName, lessons, extra = {}, file, builtIn = {} }: Options): VocabSource {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const byLevel = new Map<number, Lesson[]>();
  for (const lesson of lessons) byLevel.set(lesson.hsk, [...(byLevel.get(lesson.hsk) ?? []), lesson]);
  // A word listed twice belongs to the list that comes last.
  const levelByWord = new Map<string, number>([
    ...Object.entries(extra).flatMap(([level, ids]) => ids.map((id) => [id, Number(level)] as const)),
    ...lessons.flatMap((l) => l.wordIds.map((id) => [id, l.hsk] as const)),
  ]);
  const levelOf = (wordId: string) => levelByWord.get(wordId);
  const cache = new Map<number, Promise<Details>>();

  function loadLevel(level: number): Promise<Details> {
    let pending = cache.get(level);
    if (!pending) {
      const words: Promise<Word[]> = builtIn[level]
        ? Promise.resolve(builtIn[level]())
        : fetch(`${import.meta.env.BASE_URL}vocab/${file(level)}.json`).then((res) => {
            if (!res.ok) throw new Error(`Couldn’t load ${levelName(level)} vocabulary`);
            return res.json() as Promise<Word[]>;
          });
      pending = words.then((list) => new Map(list.map((w) => [w.id, w])));
      pending.catch(() => cache.delete(level));
      cache.set(level, pending);
    }
    return pending;
  }

  return {
    language,
    levels: [...byLevel.keys()],
    levelName,
    lessons,
    lessonsForLevel: (level) => byLevel.get(level) ?? [],
    getLesson: (id) => byId.get(id),
    getNextLesson(id) {
      const index = lessons.findIndex((l) => l.id === id);
      return index >= 0 ? lessons[index + 1] : undefined;
    },
    levelOf,
    loadLevel,
    async loadWords(ids) {
      const levels = new Set(ids.map(levelOf).filter((l): l is number => l !== undefined));
      const maps = await Promise.all([...levels].map(loadLevel));
      const words: Record<string, Word> = {};
      for (const id of ids) {
        const word = maps.find((m) => m.has(id))?.get(id);
        if (word) words[id] = word;
      }
      return words;
    },
  };
}

/** Words of a lesson that are in the review deck. Counted from cards, so lessons can be regrouped. */
export const learnedWords = (cards: Record<string, unknown>, lesson: Lesson) => lesson.wordIds.filter((id) => id in cards).length;
