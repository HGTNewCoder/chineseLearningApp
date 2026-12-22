import { UNIT_1 } from '../data/korean/unit1';
import { UNIT_2 } from '../data/korean/unit2';
import { UNIT_3 } from '../data/korean/unit3';
import { UNIT_4 } from '../data/korean/unit4';
import { UNIT_5 } from '../data/korean/unit5';
import { UNIT_6 } from '../data/korean/unit6';
import type { HangulItem } from './hangul';
import { wordId, type CourseLesson, type CourseUnit, type CourseWord } from './koreanLesson';

/** Part 1 of the beginner course (A1): six units of six lessons, after the Hangul units. */
export const COURSE_UNITS: CourseUnit[] = [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6];
export const COURSE_LESSONS: CourseLesson[] = COURSE_UNITS.flatMap((u) => u.lessons);

export const getCourseLesson = (slug: string) => COURSE_LESSONS.find((l) => l.slug === slug);
export const unitOfLesson = (lesson: CourseLesson) => COURSE_UNITS.find((u) => u.lessons.includes(lesson))!;
export const lessonOfCard = (id: string) => COURSE_LESSONS.find((l) => l.id === id);

/** A course word as a review item, so words share the Hangul review deck and quiz. */
export const wordItem = (word: CourseWord): HangulItem => ({
  id: wordId(word.ko),
  text: word.ko,
  roman: word.roman,
  sound: word.note ?? '',
  say: word.ko,
  meaning: word.en,
});

export const COURSE_ITEMS: HangulItem[] = COURSE_LESSONS.flatMap((l) => l.words.map(wordItem));
const LESSON_OF_WORD = new Map(COURSE_LESSONS.flatMap((l) => l.words.map((w) => [wordId(w.ko), l] as const)));
export const lessonOfWord = (id: string) => LESSON_OF_WORD.get(id);

/** A lesson counts as done once its pattern has a review card. */
export const lessonDone = (cards: Record<string, unknown>, lesson: CourseLesson) => lesson.id in cards;
export const nextLesson = (cards: Record<string, unknown>) => COURSE_LESSONS.find((l) => !lessonDone(cards, l));
