import { UNIT_1 } from '../data/korean/unit1';
import { UNIT_2 } from '../data/korean/unit2';
import { UNIT_3 } from '../data/korean/unit3';
import { UNIT_4 } from '../data/korean/unit4';
import { UNIT_5 } from '../data/korean/unit5';
import { UNIT_6 } from '../data/korean/unit6';
import { createCourse } from './course';
import { wordId } from './koreanLesson';

/** Part 1 of the beginner course (A1): six units of six lessons, after the Hangul units. */
export const KOREAN_COURSE = createCourse({
  language: 'ko',
  lang: 'ko',
  path: '/ko/lessons',
  reviewPath: '/ko/review',
  units: [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6],
  wordId,
});
export const COURSE_UNITS = KOREAN_COURSE.units;
export const COURSE_LESSONS = KOREAN_COURSE.lessons;
export const COURSE_ITEMS = KOREAN_COURSE.items;

export const getCourseLesson = (slug: string) => COURSE_LESSONS.find((l) => l.slug === slug);
