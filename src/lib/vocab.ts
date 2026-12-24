import legacyWords from '../data/legacy-words.json';
import lessonIndex from '../data/lessons.json';
import type { Lesson } from './types';
import { createVocab } from './vocabSource';

/** The syllabus teaches HSK 7 to 9 as one band; 0 holds words that only the older HSK 2.0 had. */
const LEVEL_NAMES: Record<number, string> = { 0: 'Earlier HSK', 7: 'HSK 7–9' };

/** Chinese vocabulary by HSK 3.0 level (the syllabus in force since July 2026). Word details live in public/vocab/hsk<N>.json. */
export const CHINESE_VOCAB = createVocab({
  language: 'zh',
  levelName: (level) => LEVEL_NAMES[level] ?? `HSK ${level}`,
  lessons: lessonIndex as Lesson[],
  extra: { 0: legacyWords },
  file: (level) => `hsk${level}`,
});

export const { lessons: LESSONS, levels: LEVELS, getLesson, getNextLesson, levelOf, levelName, lessonsForLevel, loadLevel, loadWords } = CHINESE_VOCAB;
export const TOTAL_WORDS = LESSONS.reduce((n, l) => n + l.wordIds.length, 0);
