import type { CourseLesson, CourseUnit, CourseWord, Exercise, Line, Sentence } from './course';
import type { Ending } from './koreanGrammar';
import { splitRoman } from './koreanRoman';
import { KO_PREFIX } from './language';

/**
 * Authoring helpers for the beginner Korean course (Part 1, A1). The data lives in
 * src/data/korean/; see docs/research/korean-curriculum.md for the plan behind it.
 */

/** Lesson ids are `ko:lesson:<slug>`, which can't clash with word ids (`ko:` + Hangul). */
export const lessonId = (slug: string) => `${KO_PREFIX}lesson:${slug}`;
export const wordId = (ko: string) => `${KO_PREFIX}${ko}`;

export const w = (ko: string, roman: string, en: string, note?: string): CourseWord => ({ text: ko, roman: splitRoman(ko, roman), en, note });
export const s = (ko: string, en: string): Sentence => ({ text: ko, en });
export const line = (who: string, ko: string, en: string): Line => ({ who, text: ko, en });
export const fill = (ko: string, en: string, options: string[], note?: string): Exercise => ({ kind: 'fill', text: ko, en, options, note });
export const translate = (en: string, options: string[], note?: string): Exercise => ({ kind: 'translate', en, options, note });
export const conj = (verb: string, ending: Ending, en: string): Exercise => ({ kind: 'conjugate', verb, ending, en });

type LessonDef = Omit<CourseLesson, 'id' | 'slug' | 'review'> & { review?: boolean };

export const lesson = (slug: string, def: LessonDef): CourseLesson => ({ id: lessonId(slug), slug, review: false, ...def });
export const unit = (slug: string, title: string, summary: string, lessons: CourseLesson[]): CourseUnit => ({ slug, level: 'Part 1', title, summary, lessons });

