import type { Ending } from './koreanGrammar';
import { KO_PREFIX } from './language';

/**
 * Types and authoring helpers for the beginner Korean course (Part 1, A1). Each lesson teaches one
 * grammar pattern with a short dialogue, 8–12 words and a practice quiz. The data lives in
 * src/data/korean/; see docs/research/korean-curriculum.md for the plan behind it.
 */

export interface Sentence {
  ko: string;
  en: string;
}

export interface Line extends Sentence {
  /** Speaker name, in Hangul. */
  who: string;
}

export interface CourseWord {
  ko: string;
  /** Revised Romanization of how the word is said. */
  roman: string;
  en: string;
  note?: string;
}

/**
 * Practice written by hand. Wrong options are listed after the right one (the first option);
 * the quiz shuffles them.
 *
 * - fill:      a sentence with one ___ blank.
 * - translate: an English sentence; pick the Korean one that means it.
 * - conjugate: a dictionary form and an ending; the options are generated.
 */
export type Exercise =
  | { kind: 'fill'; ko: string; en: string; options: string[]; note?: string }
  | { kind: 'translate'; en: string; options: string[]; note?: string }
  | { kind: 'conjugate'; verb: string; ending: Ending; en: string };

export interface CourseLesson {
  /** Lesson id in progress state, and the id of the review card for its grammar pattern. */
  id: string;
  slug: string;
  title: string;
  /** "After this lesson you can …" */
  goal: string;
  /** Unit review lessons bring the unit together in a longer dialogue. */
  review: boolean;
  /** The pattern in Korean, e.g. "N이에요/예요". */
  pattern: string;
  explain: string[];
  /** Short rule rows: [when, example]. */
  table: [string, string][];
  examples: Sentence[];
  words: CourseWord[];
  dialogue: Line[];
  practice: Exercise[];
}

export interface CourseUnit {
  slug: string;
  title: string;
  /** What the learner can do by the end, in a few words. */
  summary: string;
  lessons: CourseLesson[];
}

/** Lesson ids are `ko:lesson:<slug>`, which can't clash with word ids (`ko:` + Hangul). */
export const lessonId = (slug: string) => `${KO_PREFIX}lesson:${slug}`;
export const wordId = (ko: string) => `${KO_PREFIX}${ko}`;

export const w = (ko: string, roman: string, en: string, note?: string): CourseWord => ({ ko, roman, en, note });
export const s = (ko: string, en: string): Sentence => ({ ko, en });
export const line = (who: string, ko: string, en: string): Line => ({ who, ko, en });
export const fill = (ko: string, en: string, options: string[], note?: string): Exercise => ({ kind: 'fill', ko, en, options, note });
export const translate = (en: string, options: string[], note?: string): Exercise => ({ kind: 'translate', en, options, note });
export const conj = (verb: string, ending: Ending, en: string): Exercise => ({ kind: 'conjugate', verb, ending, en });

type LessonDef = Omit<CourseLesson, 'id' | 'slug' | 'review'> & { review?: boolean };

export const lesson = (slug: string, def: LessonDef): CourseLesson => ({ id: lessonId(slug), slug, review: false, ...def });
export const unit = (slug: string, title: string, summary: string, lessons: CourseLesson[]): CourseUnit => ({ slug, title, summary, lessons });

/** The blank in a fill exercise. */
export const BLANK = '___';
