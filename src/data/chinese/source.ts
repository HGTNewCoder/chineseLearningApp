import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { wordId } from '../../lib/chineseLesson';
import { levelWords, parseCharacters, parseLessons, parseWordNotes } from '../../lib/chineseSource';
import { buildRadical, radicalsOf } from '../../lib/radicalScenes';
import { createCourse, type CourseUnit } from '../../lib/course';
import { pinyinNames } from '../../lib/partNames';
import hsk1 from '../hsk1-words.json';
import hsk2 from '../hsk2-words.json';
import { CHARACTERS, type CharNote } from './characters';
import { UNIT_1, UNIT_2 } from './unit1';
import { UNIT_3, UNIT_4 } from './unit3';
import { UNIT_5, UNIT_6, UNIT_7 } from './unit5';
import { UNIT_8, UNIT_9 } from './unit8';
import { UNIT_10, UNIT_11 } from './unit10';
import { UNIT_12, UNIT_13 } from './unit12';
import { WORD_NOTES, type WordNote } from './words';

/**
 * The whole Chinese course as it is written: HSK 1 and 2 in TypeScript, higher levels in text files.
 * Only tests and scripts/build-course.mjs import this. The app loads what the script writes.
 */
export const TEXT_LEVELS: { level: number; name: string }[] = [
  { level: 3, name: 'HSK 3' },
  { level: 4, name: 'HSK 4' },
  { level: 5, name: 'HSK 5' },
];

const read = (name: string) => readFileSync(join(process.cwd(), 'src/data/chinese', name), 'utf8');
const known = new Set([...Object.keys({ ...hsk1, ...hsk2 }), '没', '杯']);

const characters: Record<string, CharNote> = { ...CHARACTERS };
const wordNotes: Record<string, WordNote> = { ...WORD_NOTES };
const units: CourseUnit[] = [
  ...[UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6, UNIT_7].map((u) => ({ ...u, level: 'HSK 1' })),
  ...[UNIT_8, UNIT_9, UNIT_10, UNIT_11, UNIT_12, UNIT_13].map((u) => ({ ...u, level: 'HSK 2' })),
];
/** Official grammar points each level covers, by number in the HSK 3.0 syllabus. */
export const GRAMMAR: Record<string, number[]> = {};
export const LEVEL_WORDS: Record<string, string[]> = { 'HSK 1': Object.keys(hsk1), 'HSK 2': Object.keys(hsk2) };

for (const { level, name } of TEXT_LEVELS) {
  const list = levelWords(level);
  LEVEL_WORDS[name] = Object.keys(list);
  const parsed = parseLessons(read(`hsk${level}.txt`), name, list, known);
  GRAMMAR[name] = parsed.flatMap((u) => u.lessons.flatMap((l) => l.grammar));
  units.push(...parsed.map((u) => ({ ...u, lessons: u.lessons.map(({ grammar: _, ...lesson }) => lesson) })));
  const own = parseCharacters(read(`hsk${level}-characters.txt`));
  for (const char of Object.keys(own)) if (characters[char]) throw new Error(`${char} was explained in an earlier level`);
  Object.assign(characters, own);
  Object.assign(wordNotes, parseWordNotes(read(`hsk${level}-words.txt`), characters));
}

for (const [char, note] of Object.entries(characters)) characters[char] = pinyinNames(note);

// Characters explained in earlier lessons only get a short reminder.
const met = new Set<string>();
// A radical is taught once, right before the first word that has it.
const taught = new Set<string>();
units.forEach((unit, i) => {
  unit.number = i + 1;
  for (const lesson of unit.lessons) {
    const own = new Set(lesson.words.flatMap((w) => [...w.text]));
    lesson.known = [...own].filter((c) => met.has(c)).join('');
    own.forEach((c) => met.add(c));
    lesson.words.forEach((word, before) => {
      for (const entry of [...word.text].flatMap((c) => radicalsOf(c, characters[c]))) {
        if (taught.has(entry.id)) continue;
        taught.add(entry.id);
        (lesson.radicals ??= []).push({ radical: buildRadical(entry, characters), before });
      }
    });
  }
});

export const CHINESE_COURSE = createCourse({ language: 'zh', lang: 'zh-Hans', path: '/zh/lessons', reviewPath: '/zh/review', units, wordId, wordByWord: true });
export const getChineseLesson = (slug: string) => CHINESE_COURSE.lessons.find((l) => l.slug === slug);
export const COURSE_CHARACTERS = characters;
export const COURSE_WORDS = wordNotes;

/** The outline and unit files, as scripts/build-course.mjs writes them. */
export const outlineFile = () =>
  units.map((u) => ({ slug: u.slug, level: u.level, title: u.title, summary: u.summary, lessons: u.lessons.map((l) => [l.slug, l.title, l.pattern, l.words.length]) }));
export const unitFiles = () =>
  units.map((unit) => {
    const words = unit.lessons.flatMap((l) => l.words.map((w) => w.text));
    const pick = <T,>(all: Record<string, T>, keys: string[]) => Object.fromEntries([...new Set(keys)].filter((k) => all[k]).map((k) => [k, all[k]]));
    return { unit, characters: pick(characters, [...words.join('')]), words: pick(wordNotes, words) };
  });
