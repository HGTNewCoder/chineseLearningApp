import hsk1 from '../data/hsk1-words.json';
import hsk2 from '../data/hsk2-words.json';
import type { CourseLesson, CourseUnit, CourseWord, Exercise, Line, Sentence } from './course';

/**
 * Authoring helpers for HSK 1 and 2 of the Chinese course. The data lives in src/data/chinese/;
 * see docs/research/chinese-curriculum.md for the plan behind it.
 *
 * Sentences are written with a space between words ("我 是 学生。"). The helpers drop the spaces, look
 * up the pinyin in the HSK word list and keep the word breaks for "put the words in order" questions.
 */

/**
 * Course cards carry their own prefix. A plain id (`学生`) is a writing card, so finishing a lesson
 * never fills the writing practice with characters the learner hasn't drawn yet.
 */
const ZH_PREFIX = 'zh:';
const LESSON_PREFIX = `${ZH_PREFIX}lesson:`;
export const lessonId = (slug: string) => LESSON_PREFIX + slug;
export const wordId = (hanzi: string) => ZH_PREFIX + hanzi;

/** Names, places and short forms that aren't in the word list: 没 for 没有, 杯 for counting cups. */
const EXTRA: Record<string, string> = {
  您好: 'nín hǎo', 大明: 'Dà Míng', 小林: 'Xiǎo Lín', 王: 'Wáng', 王月: 'Wáng Yuè', 越南: 'Yuè nán', 美国: 'Měi guó', 北京: 'Běi jīng', 没: 'méi', 杯: 'bēi',
};
const WORDS = { ...hsk1, ...hsk2 } as unknown as Record<string, [pinyin: string, english: string]>;
/** Adds the words of a higher level, so its sentences can be given pinyin. */
export const registerWords = (words: typeof WORDS) => void Object.assign(WORDS, words);
export const PUNCTUATION: Record<string, string> = { '，': ',', '。': '.', '？': '?', '！': '!', '、': ',', '：': ':', '；': ';', '…': '…', '”': '”' };
const NUMERAL = /^[零一二三四五六七八九十百千万亿两]+$/;

export function pinyinOf(word: string): string {
  const known = EXTRA[word] ?? WORDS[word]?.[0];
  if (known) return known;
  // Numbers are built from their digits: 二十五 → èr shí wǔ.
  if (NUMERAL.test(word)) return [...word].map(pinyinOf).join(' ');
  throw new Error(`No pinyin for ${word}`);
}

/** Splits "你 好 吗？" into words and the punctuation that follows them. */
export const tokens = (spaced: string) =>
  spaced
    .trim()
    .split(/\s+/)
    .map((part) => /^(.*?)([，。？！、：]*)$/.exec(part)!)
    .map(([, word, marks]) => ({ word, marks }));

function compose(spaced: string): Omit<Sentence, 'en'> {
  const parts = tokens(spaced);
  let start = true;
  const roman = parts.map(({ word, marks }) => {
    let pinyin = pinyinOf(word);
    if (start) pinyin = pinyin[0].toUpperCase() + pinyin.slice(1);
    start = /[。？！]/.test(marks);
    return pinyin + [...marks].map((m) => PUNCTUATION[m]).join('');
  });
  return { text: spaced.replace(/ /g, ''), roman: roman.join(' '), words: parts.map((p) => p.word) };
}

export const s = (spaced: string, en: string): Sentence => ({ ...compose(spaced), en });
export const line = (who: string, spaced: string, en: string): Line => ({ who, ...s(spaced, en) });
export const fill = (spaced: string, en: string, options: string[], note?: string): Exercise => ({
  kind: 'fill',
  text: spaced.replace(/ /g, ''),
  roman: compose(spaced.replace('___', options[0])).roman,
  en,
  options,
  note,
});
export const translate = (en: string, options: string[], note?: string): Exercise => ({
  kind: 'translate',
  en,
  options: options.map((o) => o.replace(/ /g, '')),
  note,
});
export const choice = (question: string, options: string[], note?: string): Exercise => ({ kind: 'choice', question, options, note });

/** "你 叫" → lesson words, with pinyin and meaning from the HSK list. */
const lessonWords = (list: string): CourseWord[] =>
  list
    .split(/\s+/)
    .filter(Boolean)
    .map((text) => ({ text, roman: WORDS[text][0], en: WORDS[text][1] }));

type LessonDef = Omit<CourseLesson, 'id' | 'slug' | 'review' | 'words'> & { words?: string; review?: boolean };

export const lesson = (slug: string, { words = '', ...def }: LessonDef): CourseLesson => ({
  id: lessonId(slug),
  slug,
  review: false,
  ...def,
  words: lessonWords(words),
});
export const unit = (slug: string, title: string, summary: string, lessons: CourseLesson[]): Omit<CourseUnit, 'level'> => ({ slug, title, summary, lessons });
