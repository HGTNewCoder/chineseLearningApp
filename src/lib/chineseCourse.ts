import { UNIT_1, UNIT_2 } from '../data/chinese/unit1';
import { UNIT_3, UNIT_4 } from '../data/chinese/unit3';
import { UNIT_5, UNIT_6, UNIT_7 } from '../data/chinese/unit5';
import { wordId } from './chineseLesson';
import { createCourse } from './course';

/** HSK 3.0 level 1: sounds and tones first, then six units of dialogues, words and grammar. */
export const CHINESE_COURSE = createCourse({
  language: 'zh',
  lang: 'zh-Hans',
  path: '/zh/lessons',
  reviewPath: '/zh/review',
  units: [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6, UNIT_7],
  wordId,
  wordByWord: true,
});

export const getChineseLesson = (slug: string) => CHINESE_COURSE.lessons.find((l) => l.slug === slug);
