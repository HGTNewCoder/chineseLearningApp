import { UNIT_1, UNIT_2 } from '../data/chinese/unit1';
import { UNIT_3, UNIT_4 } from '../data/chinese/unit3';
import { UNIT_5, UNIT_6, UNIT_7 } from '../data/chinese/unit5';
import { UNIT_8, UNIT_9 } from '../data/chinese/unit8';
import { UNIT_10, UNIT_11 } from '../data/chinese/unit10';
import { UNIT_12, UNIT_13 } from '../data/chinese/unit12';
import { wordId } from './chineseLesson';
import { createCourse } from './course';

const HSK_1 = [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6, UNIT_7];
const HSK_2 = [UNIT_8, UNIT_9, UNIT_10, UNIT_11, UNIT_12, UNIT_13];

/** HSK 3.0 levels 1 and 2: sounds and tones first, then units of dialogues, words and grammar. */
export const CHINESE_COURSE = createCourse({
  language: 'zh',
  lang: 'zh-Hans',
  path: '/zh/lessons',
  reviewPath: '/zh/review',
  units: [...HSK_1.map((u) => ({ ...u, level: 'HSK 1' })), ...HSK_2.map((u) => ({ ...u, level: 'HSK 2' }))],
  wordId,
  wordByWord: true,
});

export const getChineseLesson = (slug: string) => CHINESE_COURSE.lessons.find((l) => l.slug === slug);
