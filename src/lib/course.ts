import type { Radical } from './radicalScenes';
import type { HangulItem } from './hangul';
import type { Ending } from './koreanGrammar';
import type { Language } from './language';

/**
 * Structured courses, shared by Korean and Chinese. Each lesson teaches one grammar pattern with a
 * short dialogue, a handful of words and a quiz. The lessons themselves live in src/data/.
 */

export interface Sentence {
  text: string;
  en: string;
  /** Pinyin. Korean sentences have none: learners read Hangul. */
  roman?: string;
  /** The words in order. Without it, words are split at spaces. */
  words?: string[];
}

export interface Line extends Sentence {
  /** Speaker name, in the script being taught. */
  who: string;
}

export interface CourseWord {
  text: string;
  /** Romanization: Revised Romanization by syllable, or pinyin. */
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
 * - conjugate: a dictionary form and an ending; the options are generated. Korean only.
 * - choice:    a question in English about sounds or rules.
 */
export type Exercise =
  | { kind: 'fill'; text: string; en: string; options: string[]; note?: string; roman?: string }
  | { kind: 'translate'; en: string; options: string[]; note?: string }
  | { kind: 'conjugate'; verb: string; ending: Ending; en: string }
  | { kind: 'choice'; question: string; options: string[]; note?: string };

export interface CourseLesson {
  /** Lesson id in progress state, and the id of the review card for its grammar pattern. */
  id: string;
  slug: string;
  title: string;
  /** "After this lesson you can …" */
  goal: string;
  /** Unit review lessons bring the unit together in a longer dialogue. */
  review: boolean;
  /** The pattern in the language itself, e.g. "N이에요/예요". */
  pattern: string;
  explain: string[];
  /** Short rule rows: [when, example]. */
  table: [string, string][];
  examples: Sentence[];
  words: CourseWord[];
  dialogue: Line[];
  practice: Exercise[];
  /** Characters of the new words that earlier lessons explained. Chinese only. */
  known?: string;
  /** Radicals to teach with a picture, each right before the word at that index. Chinese only. */
  radicals?: { radical: Radical; before: number }[];
}

export interface CourseUnit {
  slug: string;
  /** Its number in the whole course, when only some units are loaded. */
  number?: number;
  /** The level it belongs to, e.g. "HSK 1". */
  level: string;
  title: string;
  /** What the learner can do by the end, in a few words. */
  summary: string;
  lessons: CourseLesson[];
}

/** The blank in a fill exercise. */
export const BLANK = '___';

/** Everything the lesson pages and quizzes need to know about one language's course. */
export interface Course {
  language: Language;
  /** The `lang` attribute for text in the script being taught. */
  lang: string;
  /** Path of the lesson list. */
  path: string;
  /** Where finished lessons are reviewed. */
  reviewPath: string;
  units: CourseUnit[];
  lessons: CourseLesson[];
  /** Every word as a quiz item. Its id is also its review card. */
  items: HangulItem[];
  wordId: (text: string) => string;
  /** The lesson after this one, when it may be in a unit that isn't loaded. */
  after?: (lesson: CourseLesson) => Pick<CourseLesson, 'slug' | 'title'> | undefined;
  /** Teach words one at a time by taking characters apart, and keep the dialogue for last. */
  wordByWord?: boolean;
}

export function createCourse(def: Pick<Course, 'language' | 'lang' | 'path' | 'reviewPath' | 'units' | 'wordId' | 'wordByWord' | 'after'>): Course {
  const lessons = def.units.flatMap((u) => u.lessons);
  return { ...def, lessons, items: lessons.flatMap((l) => l.words.map((w) => wordItem(def.wordId, w))) };
}

/** A course word as a review item, so words share the review deck and quiz with letters. */
export const wordItem = (wordId: (text: string) => string, word: CourseWord): HangulItem => ({
  id: wordId(word.text),
  text: word.text,
  roman: word.roman,
  sound: word.note ?? '',
  say: word.text,
  meaning: word.en,
});

/** What lists of lessons need: titles without the lessons themselves. */
export type LessonHead = Pick<CourseLesson, 'id' | 'slug' | 'title' | 'pattern'>;
export interface Outline<L extends LessonHead = LessonHead> {
  path: string;
  units: (Omit<CourseUnit, 'lessons'> & { lessons: L[] })[];
  lessons: L[];
}

export const unitOfLesson = <L extends LessonHead>(course: Outline<L>, lesson: L) => course.units.find((u) => u.lessons.includes(lesson))!;

/** Where a lesson sits in the course, for headings: "Unit 2 · Lesson 3". */
export function lessonLabel<L extends LessonHead>(course: Outline<L>, lesson: L) {
  const unit = unitOfLesson(course, lesson);
  return `Unit ${unit.number ?? course.units.indexOf(unit) + 1} · Lesson ${unit.lessons.indexOf(lesson) + 1}`;
}

/** A lesson counts as done once its pattern has a review card. */
export const lessonDone = (cards: Record<string, unknown>, lesson: Pick<LessonHead, 'id'>) => lesson.id in cards;
export const nextLesson = <L extends LessonHead>(course: Outline<L>, cards: Record<string, unknown>) => course.lessons.find((l) => !lessonDone(cards, l));
