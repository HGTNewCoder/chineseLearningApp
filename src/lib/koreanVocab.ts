import topik from '../data/topik.json';
import { HANGUL_UNITS, type HangulItem } from './hangul';
import { KOREAN_COURSE } from './koreanCourse';
import { KO_PREFIX } from './language';
import type { Lesson, Word } from './types';
import { createVocab } from './vocabSource';

const LESSON_SIZE = 10;
/** Letters and words from the app's own lessons, offered for flashcard decks. */
export const COURSE_LEVEL = 0;

const toWord = (item: HangulItem): Word => ({
  id: item.id,
  hanzi: item.text,
  pinyin: item.roman,
  english: item.meaning ?? item.sound,
  hsk: COURSE_LEVEL,
});

const courseLessons: Lesson[] = [
  ...HANGUL_UNITS.map((u) => ({ title: u.title, wordIds: u.items.map((i) => i.id) })),
  ...KOREAN_COURSE.lessons.map((l) => ({ title: l.title, wordIds: l.words.map((w) => KOREAN_COURSE.wordId(w.text)) })),
]
  .filter((l) => l.wordIds.length > 0)
  .map((l, i) => ({ ...l, id: `ko:course-${i + 1}`, hsk: COURSE_LEVEL, number: i + 1 }));

const topikLessons: Lesson[] = Object.entries(topik).flatMap(([level, list]) => {
  const ids = list.split(' ').map((text) => KO_PREFIX + text);
  return Array.from({ length: Math.ceil(ids.length / LESSON_SIZE) }, (_, i) => ({
    id: `ko:topik${level}-${i + 1}`,
    title: `TOPIK ${level} · Lesson ${i + 1}`,
    hsk: Number(level),
    number: i + 1,
    wordIds: ids.slice(i * LESSON_SIZE, (i + 1) * LESSON_SIZE),
  }));
});

/** Korean vocabulary by TOPIK level. Word details live in public/vocab/topik<N>.json. */
export const KOREAN_VOCAB = createVocab({
  language: 'ko',
  levelName: (level) => (level === COURSE_LEVEL ? 'Lessons' : `TOPIK ${level}`),
  lessons: [...courseLessons, ...topikLessons],
  file: (level) => `topik${level}`,
  builtIn: { [COURSE_LEVEL]: () => [...HANGUL_UNITS.flatMap((u) => u.items), ...KOREAN_COURSE.items].map(toWord) },
});

export const TOPIK_LEVELS = KOREAN_VOCAB.levels.filter((l) => l !== COURSE_LEVEL);

/** `/ko/vocabulary/topik1-3` ↔ the lesson id, which carries the language prefix. */
export const topikLesson = (slug: string) => (slug.startsWith('topik') ? KOREAN_VOCAB.getLesson(KO_PREFIX + slug) : undefined);

/** A vocabulary word as a quiz item, the shape letters and course words already have. */
export const vocabItem = (word: Word): HangulItem => ({
  id: word.id,
  text: word.hanzi,
  roman: word.pinyin,
  sound: '',
  say: word.hanzi,
  meaning: word.english,
});
