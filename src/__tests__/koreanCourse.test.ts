import { describe, expect, it } from 'vitest';
import { HANGUL_UNITS } from '../lib/hangul';
import { buildReviewQuiz } from '../lib/hangulQuiz';
import { BLANK, lessonDone, nextLesson } from '../lib/course';
import { COURSE_LESSONS, COURSE_UNITS, getCourseLesson, KOREAN_COURSE } from '../lib/koreanCourse';
import { conjugate } from '../lib/koreanGrammar';
import { lessonId } from '../lib/koreanLesson';
import { buildLessonQuiz, buildPatternQuestion, orderQuestion, wordsOf, wrongForms } from '../lib/courseQuiz';

/** A small seeded generator so shuffles are repeatable. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('course data', () => {
  it('has six units of six lessons, each ending in a review', () => {
    expect(COURSE_UNITS).toHaveLength(6);
    for (const unit of COURSE_UNITS) {
      expect(unit.lessons).toHaveLength(6);
      expect(unit.lessons.map((l) => l.review)).toEqual([false, false, false, false, false, true]);
    }
    expect(COURSE_LESSONS).toHaveLength(36);
  });

  it('uses unique slugs that never clash with a Hangul unit', () => {
    const slugs = COURSE_LESSONS.map((l) => l.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const unit of HANGUL_UNITS) expect(slugs).not.toContain(unit.slug);
    expect(getCourseLesson('i-am')?.id).toBe(lessonId('i-am'));
  });

  it('teaches each word once, with a romanization and a meaning', () => {
    const words = COURSE_LESSONS.flatMap((l) => l.words);
    const texts = words.map((w) => w.text);
    expect(new Set(texts).size).toBe(texts.length);
    for (const word of words) {
      expect(word.roman, word.text).toMatch(/^[a-z ]+$/);
      expect(word.en.length, word.text).toBeGreaterThan(0);
    }
    for (const lesson of COURSE_LESSONS.filter((l) => !l.review)) {
      expect(lesson.words.length, lesson.slug).toBeGreaterThanOrEqual(8);
    }
    expect(words.length).toBeGreaterThan(250);
  });

  it('gives every lesson a goal, a dialogue, a rule table and examples', () => {
    for (const lesson of COURSE_LESSONS) {
      expect(lesson.goal, lesson.slug).not.toBe('');
      expect(lesson.dialogue.length, lesson.slug).toBeGreaterThanOrEqual(3);
      expect(lesson.table.length, lesson.slug).toBeGreaterThanOrEqual(3);
      expect(lesson.examples.length, lesson.slug).toBe(3);
      expect(lesson.practice.length, lesson.slug).toBeGreaterThanOrEqual(4);
    }
  });

  it('writes practice that can be answered', () => {
    for (const lesson of COURSE_LESSONS) {
      for (const exercise of lesson.practice) {
        if (exercise.kind === 'conjugate') {
          expect(() => conjugate(exercise.verb, exercise.ending), `${lesson.slug}: ${exercise.verb}`).not.toThrow();
          expect(wrongForms(exercise.verb, exercise.ending).length, exercise.verb).toBeGreaterThanOrEqual(3);
          continue;
        }
        expect(new Set(exercise.options).size, `${lesson.slug}: ${exercise.options}`).toBe(exercise.options.length);
        expect(exercise.options.length).toBeGreaterThanOrEqual(2);
        if (exercise.kind === 'fill') expect(exercise.text.split(BLANK), `${lesson.slug}: ${exercise.text}`).toHaveLength(2);
      }
    }
  });

  it('has at least two sentences per lesson that can be put in order', () => {
    for (const lesson of COURSE_LESSONS) {
      const orderable = [...lesson.examples, ...lesson.dialogue].filter((s) => {
        const n = wordsOf(s).length;
        return n >= 3 && n <= 7;
      });
      expect(orderable.length, lesson.slug).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('lesson quiz', () => {
  const lesson = getCourseLesson('object')!;

  it('asks word meanings first, then the lesson practice and two sentences to order', () => {
    const quiz = buildLessonQuiz(KOREAN_COURSE, lesson, { listen: false, random: seeded(1) });
    expect(quiz.slice(0, 5).every((q) => q.kind === 'meaning')).toBe(true);
    expect(quiz.filter((q) => q.kind === 'order')).toHaveLength(2);
    expect(quiz).toHaveLength(5 + lesson.practice.length + 2);
    expect(quiz.some((q) => q.kind === 'hear')).toBe(false);
    for (const q of quiz) expect(q.options, q.kind).toContain(q.kind === 'order' ? q.options[0] : q.answer);
  });

  it('adds listening questions when there is a Korean voice', () => {
    const quiz = buildLessonQuiz(KOREAN_COURSE, lesson, { listen: true, random: seeded(2) });
    const heard = quiz.filter((q) => q.kind === 'hear');
    expect(heard).toHaveLength(2);
    for (const q of heard) expect(q.options).toContain(q.answer);
  });

  it('grades sentence questions on the lesson card and meanings on the word card', () => {
    const quiz = buildLessonQuiz(KOREAN_COURSE, lesson, { listen: false, random: seeded(3) });
    for (const q of quiz) expect(q.item.id).toBe(q.kind === 'meaning' ? `ko:${q.item.text}` : lesson.id);
  });

  it('builds order questions whose tiles spell the answer', () => {
    const q = orderQuestion(KOREAN_COURSE, lesson, { text: '저는 커피를 마셔요.', en: 'I drink coffee.' }, seeded(4))!;
    expect(q.answer).toBe('저는 커피를 마셔요');
    expect(wordsOf({ text: '네, 감사합니다.' })).toEqual(['네', '감사합니다']);
    expect([...q.options].sort()).toEqual([...q.pieces!].sort());
    expect(q.options.join(' ')).not.toBe(q.answer);
  });

  it('fills the blank in the finished sentence', () => {
    const quiz = buildLessonQuiz(KOREAN_COURSE, getCourseLesson('i-am')!, { listen: false, random: seeded(5) });
    const fill = quiz.find((q) => q.kind === 'fill' && q.prompt === '저는 학생___.')!;
    expect(fill.answer).toBe('이에요');
    expect(fill.full?.text).toBe('저는 학생이에요.');
  });

  it('generates conjugation options with one right form', () => {
    const quiz = buildLessonQuiz(KOREAN_COURSE, getCourseLesson('present')!, { listen: false, random: seeded(6) });
    const q = quiz.find((x) => x.kind === 'conjugate' && x.prompt === '마시다')!;
    expect(q.answer).toBe('마셔요');
    expect(q.options).toHaveLength(4);
    expect(q.options.filter((o) => o === '마셔요')).toHaveLength(1);
  });
});

describe('course progress and review', () => {
  it('counts a lesson as done once its pattern card exists', () => {
    const first = COURSE_LESSONS[0];
    expect(nextLesson(KOREAN_COURSE, {})).toBe(first);
    expect(lessonDone({ [first.id]: {} }, first)).toBe(true);
    expect(nextLesson(KOREAN_COURSE, { [first.id]: {} })).toBe(COURSE_LESSONS[1]);
  });

  it('reviews lesson cards with their practice and course words by meaning', () => {
    const quiz = buildReviewQuiz([lessonId('past'), 'ko:학생', 'ko:ㅏ'], { listen: false, random: seeded(7) });
    expect(quiz).toHaveLength(3);
    expect(quiz[0].item.id).toBe(lessonId('past'));
    expect(['fill', 'conjugate', 'translate', 'order']).toContain(quiz[0].kind);
    expect(quiz[1].kind).toBe('meaning');
    expect(quiz[1].answer).toBe('student');
    expect(quiz[2].item.id).toBe('ko:ㅏ');
  });

  it('can build a review question for every lesson', () => {
    for (const lesson of COURSE_LESSONS) expect(buildPatternQuestion(KOREAN_COURSE, lesson, seeded(8)).item.id).toBe(lesson.id);
  });
});
