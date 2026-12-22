import type { HangulItem } from './hangul';
import type { Question } from './hangulQuiz';
import { COURSE_ITEMS, unitOfLesson, wordItem } from './koreanCourse';
import { conjugate, ENDING_NAMES, infinitive, stemOf, type Ending } from './koreanGrammar';
import { BLANK, type CourseLesson, type Exercise, type Sentence } from './koreanLesson';
import { shuffle, type Random } from './random';

/**
 * Practice questions for the beginner course. Sentence questions grade the lesson's pattern card
 * (the lesson id); meaning questions grade the word's own card.
 *
 * - meaning:   see a word, pick what it means.
 * - fill:      pick what goes in the blank.
 * - conjugate: pick the right form of a verb.
 * - order:     put the words of a sentence in order (tiles, like spell).
 * - translate: see an English sentence, pick the Korean one.
 * - hear:      hear a sentence, pick what it means. Only with a Korean voice.
 */

const OPTIONS = 4;

/** The item a sentence question grades and speaks: the lesson's pattern card. */
const sentenceItem = (lesson: CourseLesson, sentence: Sentence): HangulItem => ({
  id: lesson.id,
  text: sentence.ko,
  roman: '',
  sound: '',
  say: sentence.ko,
  meaning: sentence.en,
});

/** Words of a sentence without punctuation. */
export const wordsOf = (ko: string) =>
  ko
    .replace(/[.?!,]/g, '')
    .split(/\s+/)
    .filter(Boolean);

const unique = (list: string[]) => [...new Set(list)];

/** Believable wrong forms: the ending glued on without its sound rules, or the right rules with another ending. */
export function wrongForms(verb: string, ending: Ending): string[] {
  const stem = stemOf(verb);
  const other = (e: Ending) => conjugate(verb, e);
  const guesses: Record<Ending, string[]> = {
    polite: [stem + '어요', stem + '아요', stem + '요', other('past')],
    past: [stem + '었어요', stem + '았어요', other('polite'), other('future')],
    formal: [stem + '습니다', stem + '니다', other('polite'), other('past')],
    formalQuestion: [stem + '습니까?', stem + '니까?', other('formal'), other('polite') + '?'],
    want: [infinitive(verb) + ' 싶어요', stem + '지 싶어요', other('not'), other('future')],
    request: [stem + '으세요', stem + '세요', other('polite'), other('suggest')],
    suggest: [stem + '을까요?', stem + '까요?', other('future'), other('request')],
    future: [stem + '을 거예요', stem + ' 거예요', other('past'), other('suggest')],
    can: [stem + '을 수 있어요', stem + ' 수 있어요', other('cannot'), other('future')],
    cannot: [stem + '을 수 없어요', stem + ' 수 없어요', other('can'), other('not')],
    not: [stem + '지 안아요', infinitive(verb) + '지 않아요', other('polite'), other('cannot')],
    and: [infinitive(verb) + '고', stem + '지만', other('polite'), stem + '서'],
    but: [infinitive(verb) + '지만', stem + '고', other('polite'), stem + '지마'],
  };
  const answer = conjugate(verb, ending);
  return unique(guesses[ending]).filter((form) => form !== answer && form.length > 0);
}

export function exerciseQuestion(lesson: CourseLesson, exercise: Exercise, random: Random = Math.random): Question {
  if (exercise.kind === 'conjugate') {
    const answer = conjugate(exercise.verb, exercise.ending);
    const full = { ko: answer, en: exercise.en };
    return {
      kind: 'conjugate',
      item: sentenceItem(lesson, full),
      prompt: exercise.verb,
      hint: ENDING_NAMES[exercise.ending],
      answer,
      options: shuffle([answer, ...shuffle(wrongForms(exercise.verb, exercise.ending), random).slice(0, OPTIONS - 1)], random),
      full,
    };
  }
  const answer = exercise.options[0];
  const options = shuffle(unique(exercise.options), random);
  if (exercise.kind === 'fill') {
    const full = { ko: exercise.ko.replace(BLANK, answer), en: exercise.en };
    return { kind: 'fill', item: sentenceItem(lesson, full), prompt: exercise.ko, hint: exercise.en, answer, options, full, note: exercise.note };
  }
  const full = { ko: answer, en: exercise.en };
  return { kind: 'translate', item: sentenceItem(lesson, full), prompt: exercise.en, answer, options, full, note: exercise.note };
}

/** Put a sentence's words in order. Only for sentences of three to seven words. */
export function orderQuestion(lesson: CourseLesson, sentence: Sentence, random: Random = Math.random): Question | null {
  const pieces = wordsOf(sentence.ko);
  if (pieces.length < 3 || pieces.length > 7) return null;
  // Make sure the tiles don't start out in the right order.
  let options = shuffle(pieces, random);
  for (let tries = 0; tries < 5 && options.join(' ') === pieces.join(' '); tries++) options = shuffle(pieces, random);
  return { kind: 'order', item: sentenceItem(lesson, sentence), prompt: sentence.en, answer: pieces.join(' '), pieces, options, full: sentence };
}

/** Hear a sentence, pick its meaning from the lesson's other sentences. */
export function hearQuestion(lesson: CourseLesson, sentence: Sentence, pool: Sentence[], random: Random = Math.random): Question {
  const others = unique(shuffle(pool, random).map((s) => s.en)).filter((en) => en !== sentence.en);
  return {
    kind: 'hear',
    item: sentenceItem(lesson, sentence),
    answer: sentence.en,
    options: shuffle([sentence.en, ...others.slice(0, OPTIONS - 1)], random),
    full: sentence,
  };
}

/** See a word, pick its meaning. Wrong meanings come from the same unit first. */
export function meaningQuestion(item: HangulItem, pool: HangulItem[], random: Random = Math.random): Question {
  const answer = item.meaning ?? item.roman;
  const wrong: string[] = [];
  for (const candidates of [shuffle(pool, random), shuffle(COURSE_ITEMS, random)]) {
    for (const other of candidates) {
      if (wrong.length === OPTIONS - 1) break;
      const meaning = other.meaning;
      if (!meaning || meaning === answer || wrong.includes(meaning)) continue;
      wrong.push(meaning);
    }
  }
  return { kind: 'meaning', item, answer, options: shuffle([answer, ...wrong], random) };
}

const sentencesOf = (lesson: CourseLesson): Sentence[] => [...lesson.examples, ...lesson.dialogue.map(({ ko, en }) => ({ ko, en }))];

const unitWords = (lesson: CourseLesson) => unitOfLesson(lesson).lessons.flatMap((l) => l.words).map(wordItem);

/** How many words each lesson quiz checks before the grammar questions. */
export const MEANINGS_PER_LESSON = 5;

/**
 * A lesson quiz: a few word meanings first, then the lesson's own practice, two sentences to put
 * in order and, with a Korean voice, two sentences to understand by ear. Review lessons draw
 * their words from the whole unit.
 */
export function buildLessonQuiz(lesson: CourseLesson, { listen, random = Math.random }: { listen: boolean; random?: Random }): Question[] {
  const pool = unitWords(lesson);
  const own = lesson.review ? pool : lesson.words.map(wordItem);
  const meanings = shuffle(own, random)
    .slice(0, MEANINGS_PER_LESSON)
    .map((item) => meaningQuestion(item, pool, random));
  const practice = lesson.practice.map((exercise) => exerciseQuestion(lesson, exercise, random));
  const ordered = shuffle(sentencesOf(lesson), random)
    .map((sentence) => orderQuestion(lesson, sentence, random))
    .filter((q): q is Question => q !== null)
    .slice(0, 2);
  const sentences = sentencesOf(lesson);
  const heard = listen
    ? shuffle(sentences, random)
        .slice(0, 2)
        .map((sentence) => hearQuestion(lesson, sentence, sentences, random))
    : [];
  return [...meanings, ...shuffle([...practice, ...ordered, ...heard], random)];
}

/** One question for a lesson's pattern card in review: any of its practice, or one of its examples to order. */
export function buildPatternQuestion(lesson: CourseLesson, random: Random = Math.random): Question {
  const options = [
    ...lesson.practice.map((exercise) => () => exerciseQuestion(lesson, exercise, random)),
    ...sentencesOf(lesson).map((sentence) => () => orderQuestion(lesson, sentence, random)),
  ];
  for (const make of shuffle(options, random)) {
    const question = make();
    if (question) return question;
  }
  throw new Error(`Lesson ${lesson.slug} has nothing to practice`);
}

/** A review question for a course word: its meaning, or (with a voice, now and then) hearing it. */
export function buildWordQuestion(item: HangulItem, lesson: CourseLesson, listen: boolean, random: Random = Math.random): Question {
  const pool = unitWords(lesson);
  if (listen && random() < 1 / 3) {
    const others = unique(shuffle(pool, random).map((w) => w.text)).filter((t) => t !== item.text);
    return { kind: 'listen', item, answer: item.text, options: shuffle([item.text, ...others.slice(0, OPTIONS - 1)], random) };
  }
  return meaningQuestion(item, pool, random);
}
