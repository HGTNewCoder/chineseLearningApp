import { describe, expect, it } from 'vitest';
import names from '../data/chinese/names.json';
import outline from '../data/chinese-outline.json';
import { CHINESE_COURSE, getChineseLesson, GRAMMAR, LEVEL_WORDS, outlineFile } from '../data/chinese/source';
import { pinyinOf, s, tokens } from '../lib/chineseLesson';
import { BLANK, lessonDone, nextLesson } from '../lib/course';
import { buildCourseReview, buildLessonQuiz, orderQuestion } from '../lib/courseQuiz';
import { isCourseId, languageOfId } from '../lib/language';

/** A small seeded generator so shuffles are repeatable. */
function seededRandom(seed: number) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

const { lessons } = CHINESE_COURSE;
/** Names and short forms the course uses without teaching them as words. */
const FREE = ['您好', '没', '杯', ...Object.keys(names)];
/** The official HSK 3.0 grammar points of each level, by number. */
const POINTS: Record<string, [first: number, last: number]> = { 'HSK 3': [149, 244], 'HSK 4': [245, 339], 'HSK 5': [340, 409] };

describe('Chinese course data', () => {
  it.each(Object.entries(LEVEL_WORDS))('teaches every %s word exactly once, in the units of that level', (level, list) => {
    const taught = CHINESE_COURSE.units.filter((u) => u.level === level).flatMap((u) => u.lessons.flatMap((l) => l.words.map((w) => w.text)));
    expect(taught.filter((w, i) => taught.indexOf(w) !== i)).toEqual([]);
    expect([...taught].sort()).toEqual([...list].sort());
  });

  it.each(Object.entries(POINTS))('covers every grammar point of %s', (level, [first, last]) => {
    const all = Array.from({ length: last - first + 1 }, (_, i) => first + i);
    const covered = new Set(GRAMMAR[level]);
    expect(all.filter((n) => !covered.has(n))).toEqual([]);
  });

  it('has an outline that matches the lessons (npm run course)', () => {
    expect(outline).toEqual(outlineFile());
  });

  it('has unique slugs and ids that stay apart from the writing cards', () => {
    expect(new Set(lessons.map((l) => l.slug)).size).toBe(lessons.length);
    expect(new Set(CHINESE_COURSE.units.map((u) => u.slug)).size).toBe(CHINESE_COURSE.units.length);
    for (const l of lessons) expect(l.slug).not.toMatch(/^hsk\d/);
    for (const id of [...lessons.map((l) => l.id), ...CHINESE_COURSE.items.map((i) => i.id)]) {
      expect(isCourseId(id)).toBe(true);
      expect(languageOfId(id)).toBe('zh');
    }
  });

  it('only uses words the learner has met', () => {
    const known = new Set(FREE);
    const problems: string[] = [];
    const numeral = /^[零一二三四五六七八九十百千万亿两]+$/;
    for (const lesson of lessons) {
      lesson.words.forEach((w) => known.add(w.text));
      const used = [...lesson.examples, ...lesson.dialogue].flatMap((x) => x.words!);
      for (const word of used) if (!known.has(word) && !(numeral.test(word) && known.has('十'))) problems.push(`${lesson.slug}: ${word}`);
    }
    expect(problems).toEqual([]);
  });

  it.each(lessons.map((l) => [l.slug, l] as const))('%s is complete', (_, lesson) => {
    expect(lesson.dialogue.length).toBeGreaterThanOrEqual(4);
    expect(lesson.examples).toHaveLength(3);
    expect(lesson.table.length).toBeGreaterThanOrEqual(3);
    expect(lesson.practice.length).toBeGreaterThanOrEqual(4);
    expect(lesson.review).toBe(lesson.words.length === 0);
    for (const line of [...lesson.examples, ...lesson.dialogue]) {
      expect(line.text).not.toMatch(/ /);
      expect(line.words!.join('')).toBe(line.text.replace(/[，。？！、：；…“”《》—]/g, ''));
      expect(line.roman).toMatch(/^“?\p{Lu}/u);
    }
    for (const exercise of lesson.practice) {
      if (exercise.kind === 'conjugate') throw new Error('Korean only');
      expect(new Set(exercise.options).size).toBe(exercise.options.length);
      expect(exercise.options.length).toBeGreaterThanOrEqual(3);
      if (exercise.kind === 'fill') expect(exercise.text.split(BLANK)).toHaveLength(2);
    }
  });

  it('knows the next lesson', () => {
    expect(nextLesson(CHINESE_COURSE, {})).toBe(lessons[0]);
    expect(nextLesson(CHINESE_COURSE, { [lessons[0].id]: {} })).toBe(lessons[1]);
    expect(lessonDone({ [lessons[0].id]: {} }, lessons[0])).toBe(true);
  });
});

describe('sentences', () => {
  it('adds pinyin from the word list, with numbers and punctuation', () => {
    expect(s('我 二十五 岁， 你 呢？', '')).toMatchObject({ text: '我二十五岁，你呢？', roman: 'Wǒ èr shí wǔ suì, nǐ ne?', words: ['我', '二十五', '岁', '你', '呢'] });
    expect(tokens('你 好！')).toEqual([{ word: '你', marks: '' }, { word: '好', marks: '！' }]);
    expect(() => pinyinOf('鑫')).toThrow(/鑫/);
  });
});

describe('Chinese lesson quiz', () => {
  it.each(lessons.map((l) => [l.slug, l] as const))('%s builds answerable questions', (_, lesson) => {
    for (let seed = 1; seed <= 5; seed++) {
      const quiz = buildLessonQuiz(CHINESE_COURSE, lesson, { listen: true, random: seededRandom(seed) });
      expect(quiz.length).toBeGreaterThanOrEqual(6);
      expect(quiz.some((q) => q.kind === 'read')).toBe(true);
      for (const q of quiz) {
        if (q.kind === 'order') expect([...q.options].sort()).toEqual([...q.pieces!].sort());
        else {
          expect(q.options.filter((o) => o === q.answer)).toHaveLength(1);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(q.options.length).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('accepts a time word before or after the subject', () => {
    const lesson = getChineseLesson('dates')!;
    const q = orderQuestion(CHINESE_COURSE, lesson, s('我 今天 上班。', 'I work today.'))!;
    expect(q.answer).toBe('我今天上班');
    expect(q.accept).toEqual(['今天我上班']);
  });

  it('reviews words and patterns, and skips other cards', () => {
    const quiz = buildCourseReview(CHINESE_COURSE, ['zh:学生', 'zh:lesson:family', '学生', 'ko:학생'], { listen: false, random: seededRandom(3) });
    expect(quiz.map((q) => q.item.id)).toHaveLength(2);
    expect(quiz[1].item.id).toBe('zh:lesson:family');
  });
});
