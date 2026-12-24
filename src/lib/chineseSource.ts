import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { RADICALS, type CharNote, type CharPart } from '../data/chinese/characters';
import type { CourseLesson, CourseUnit, Exercise, Line, Sentence } from './course';
import { lessonId, pinyinOf, PUNCTUATION, registerWords } from './chineseLesson';

/**
 * Reads the text files that HSK 3 and up are written in (src/data/chinese/hsk*.txt). Runs in Node only:
 * scripts/build-course.mjs turns the result into the files the app loads. Each parser below describes
 * its own format.
 */

const require = createRequire(import.meta.url);

/* ---------- words of a sentence ---------- */

/** Names and places used in sentences without being taught. */
const NAMES: Record<string, string> = JSON.parse(readFileSync(join(process.cwd(), 'src/data/chinese/names.json'), 'utf8'));
const NUMERAL = /^[零一二三四五六七八九十百千万亿两]+$/;
const MARKS = '，。？！、：；…“”《》—';

/** Pairs of words that look like another word: 一个人 is 一 + 个 + 人, never 一 + 个人. */
const NOT_AFTER: [before: RegExp, word: string][] = [
  [/[一二两三四五六七八九十几这那哪每]$/, '个人'],
];

/** Splits a stretch of characters into the fewest words. Ties go to the split whose first word is longer. */
function segment(text: string, known: ReadonlySet<string>, where: string): string[] {
  const best: (string[] | null)[] = Array(text.length + 1).fill(null);
  best[text.length] = [];
  const cost = (words: string[]) => words.length;
  for (let i = text.length - 1; i >= 0; i--) {
    for (let end = Math.min(text.length, i + 9); end > i; end--) {
      const rest = best[end];
      const word = text.slice(i, end);
      if (!rest || !(known.has(word) || word in NAMES || (NUMERAL.test(word) && known.has('十')))) continue;
      if (NOT_AFTER.some(([before, bad]) => bad === word && before.test(text.slice(0, i)))) continue;
      if (!best[i] || cost(rest) + 1 < cost(best[i]!)) best[i] = [word, ...rest];
    }
  }
  if (!best[0]) {
    // Name the first character no known word can cover.
    let at = 0;
    for (let i = 0; i < text.length; i++) if (best[i] === null) at = i;
    throw new Error(`${where}: "${text}" uses a word not taught yet, near "${text.slice(at, at + 4)}"`);
  }
  return best[0]!;
}

/** Text to a sentence. A space forces a word break; 得{děi} sets the reading of the word before it. */
export function sentence(source: string, en: string, known: ReadonlySet<string>, where: string): Sentence {
  const words: string[] = [];
  const roman: string[] = [];
  let text = '';
  let start = true;
  let glue = '';
  for (const chunk of source.trim().match(new RegExp(`[${MARKS}]|\\{[^}]*\\}|\\s+|[^${MARKS}\\s{]+`, 'gu')) ?? []) {
    if (/^\s+$/.test(chunk)) continue;
    if (chunk[0] === '{') {
      const reading = chunk.slice(1, -1);
      const first = /^\p{Lu}/u.test(roman.at(-1)!);
      roman[roman.length - 1] = first ? reading[0].toUpperCase() + reading.slice(1) : reading;
      continue;
    }
    text += chunk;
    if (MARKS.includes(chunk)) {
      const mark = PUNCTUATION[chunk] ?? '';
      if (chunk === '“') glue = '“';
      else if (roman.length) roman[roman.length - 1] += mark;
      if (/[。？！]/.test(chunk)) start = true;
      continue;
    }
    for (const word of segment(chunk, known, where)) {
      let pinyin = NAMES[word] ?? pinyinOf(word);
      if (start) pinyin = pinyin[0].toUpperCase() + pinyin.slice(1);
      start = false;
      words.push(word);
      roman.push(glue + pinyin);
      glue = '';
    }
  }
  return { text, en, roman: roman.join(' '), words };
}

/* ---------- lessons ---------- */

export interface SourceUnit extends Omit<CourseUnit, 'lessons'> {
  lessons: (CourseLesson & { grammar: number[] })[];
}

const cells = (line: string) => line.split('|').map((c) => c.trim());
const options = (cell: string) => cell.split(' / ').map((o) => o.trim());

/**
 * One line per thing, cells split by `|`, options by ` / ` with the right one first:
 *   @ slug | title | summary          a unit
 *   # slug | title | goal             a lesson; without * words it is a review
 *   ~ pattern   ^ 149 150             the pattern; official grammar points it covers
 *   > text      + when | example      explanation; row of the grammar table
 *   * 词 词                            the words it teaches
 *   = 中文。 | English                 example (three)
 *   大明: 中文。 | English             dialogue line
 *   ? 中文 ___ 。 | English | options | note     fill in the blank
 *   % English | options | note        pick the translation
 *   ! question | options | note       any other choice
 * `known` starts with the words of the levels before and grows lesson by lesson.
 */
export function parseLessons(source: string, level: string, list: Record<string, [string, string]>, known: Set<string>): SourceUnit[] {
  const units: SourceUnit[] = [];
  let lesson: SourceUnit['lessons'][number] | undefined;
  const problems: string[] = [];
  const attempt = <T,>(make: () => T): T | undefined => {
    try {
      return make();
    } catch (e) {
      problems.push((e as Error).message);
    }
  };
  source.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('//')) return;
    const where = `${level} line ${i + 1}`;
    const kind = line[0];
    const [a, b, c, d] = cells(line.slice(1));
    if (kind === '@') {
      units.push({ slug: a, level, title: b, summary: c, lessons: [] });
      return;
    }
    if (kind === '#') {
      lesson = { id: lessonId(a), slug: a, title: b, goal: c, review: true, pattern: '', explain: [], table: [], examples: [], words: [], dialogue: [], practice: [], grammar: [] };
      units.at(-1)!.lessons.push(lesson);
      return;
    }
    if (!lesson) throw new Error(`${where}: no lesson yet`);
    const l = lesson;
    const add = (e: Exercise) => l.practice.push(e);
    if (kind === '~') l.pattern = line.slice(1).trim();
    else if (kind === '^') l.grammar.push(...line.slice(1).trim().split(/\s+/).map(Number));
    else if (kind === '>') l.explain.push(line.slice(1).trim());
    else if (kind === '+') l.table.push([a, b]);
    else if (kind === '*') {
      for (const text of line.slice(1).trim().split(/\s+/)) {
        if (!list[text]) {
          problems.push(`${where}: ${text} is not in the ${level} list`);
          continue;
        }
        l.words.push({ text, roman: list[text][0], en: list[text][1] });
        known.add(text);
      }
      l.review = false;
    } else if (kind === '=') attempt(() => l.examples.push(sentence(a, b, known, where)));
    else if (kind === '?') {
      attempt(() => {
        const opts = options(c);
        const roman = sentence(a.replace('___', ` ${opts[0]} `), b, known, where).roman;
        add({ kind: 'fill', text: a.replace(/ /g, '').replace(/\{[^}]*\}/g, ''), roman, en: b, options: opts, note: d });
      });
    } else if (kind === '%') add({ kind: 'translate', en: a, options: options(b), note: c });
    else if (kind === '!') add({ kind: 'choice', question: a, options: options(b), note: c });
    else {
      const colon = line.indexOf(':');
      if (colon < 1) throw new Error(`${where}: cannot read "${line}"`);
      const [zh, en] = cells(line.slice(colon + 1));
      attempt(() => l.dialogue.push({ who: line.slice(0, colon), ...sentence(zh, en, known, where) } as Line));
    }
  });
  if (problems.length) throw Object.assign(new Error(problems.join('\n')), { units });
  return units;
}

/** The words of a level, from the vocabulary files the app shows. */
export function levelWords(level: number): Record<string, [string, string]> {
  const words = JSON.parse(readFileSync(join(process.cwd(), `public/vocab/hsk${level}.json`), 'utf8')) as { hanzi: string; pinyin: string; english: string }[];
  const list = Object.fromEntries(words.map((w) => [w.hanzi, [w.pinyin, w.english] as [string, string]]));
  registerWords(list);
  return list;
}

/* ---------- characters ---------- */

const strokes = new Map<string, number>();
export function strokeCount(char: string): number {
  if (!strokes.has(char)) {
    const data = JSON.parse(readFileSync(require.resolve(`hanzi-writer-data/${char}.json`), 'utf8')) as { strokes: string[] };
    strokes.set(char, data.strokes.length);
  }
  return strokes.get(char)!;
}

/**
 * One character per line: `晴 | qíng | trời nắng | 日 + 青~Thanh:qīng | story`.
 * 日 means what its radical means, 月=Bộ Nhục:thịt has its own meaning, 青~Thanh:qīng hints at the sound and
 * 关#Phần trên:… is only a shape. [6] or [0,1,7] after the glyph sets its strokes. A story with * is a memory aid.
 */
export function parseCharacters(source: string): Record<string, CharNote> {
  const notes: Record<string, CharNote> = {};
  for (const raw of source.split(/\r?\n/)) {
    if (!raw.trim() || raw.startsWith('//')) continue;
    const [char, pinyin, meaning, parts = '', told = ''] = cells(raw);
    if (notes[char]) throw new Error(`${char} is explained twice`);
    const mnemonic = told.startsWith('*');
    const story = told.replace(/^\*\s*/, '') || undefined;
    if (!parts || parts === '-') {
      notes[char] = { pinyin, meaning, story, ...(mnemonic && { mnemonic }) };
      continue;
    }
    let next = 0;
    const list = parts.split(' + ').map((part): CharPart => {
      const [, glyph, own, sign, rest = ''] = /^(\P{Punctuation}|[⺀-⻿])(\[[\d,]+\])?([~=#])?(.*)$/u.exec(part.trim()) ?? [];
      if (!glyph) throw new Error(`${char}: cannot read the part "${part}"`);
      const [name, text] = rest.split(':');
      const own_ = own ? own.slice(1, -1).split(',').map(Number) : undefined;
      // [6] is a count and [0,6] are positions; a single position is written [3,].
      let at: number[];
      if (own && own.includes(',')) at = own.slice(1, -1).split(',').filter(Boolean).map(Number);
      else {
        const size = own_?.[0] ?? RADICALS[glyph]?.[2] ?? strokeCount(glyph);
        at = Array.from({ length: size }, (_, i) => next + i);
        next += size;
      }
      const full = /^(Bộ|Chữ|Phần|Nét)/.test(name) ? name : `Chữ ${name}`;
      if (sign === '~') return { glyph, name: full, role: 'sound', read: text, strokes: at };
      if (sign === '#') return { glyph, name: full, role: 'form', meaning: text, strokes: at };
      if (sign === '=') return { glyph, name: text ? full : (RADICALS[glyph]?.[0] ?? full), role: 'meaning', meaning: text ?? name, strokes: at };
      if (!RADICALS[glyph]) throw new Error(`${char}: ${glyph} needs a name and a meaning`);
      return { glyph, name: RADICALS[glyph][0], role: 'meaning', meaning: RADICALS[glyph][1], strokes: at };
    });
    notes[char] = { pinyin, meaning, story, parts: list, ...(mnemonic && { mnemonic }) };
  }
  return notes;
}

/* ---------- words ---------- */

/**
 * One word per line: `安静 | yên tĩnh | how it adds up | yên ổn + lặng`. The last cell gives the meaning each
 * character has in this word; without it the character's own meaning is used, and - means the word is learned whole.
 */
export function parseWordNotes(source: string, characters: Record<string, CharNote>): Record<string, { vi: string; combine?: string; sum?: string }> {
  const notes: Record<string, { vi: string; combine?: string; sum?: string }> = {};
  for (const raw of source.split(/\r?\n/)) {
    if (!raw.trim() || raw.startsWith('//')) continue;
    const [word, vi, combine, glosses] = cells(raw);
    if (notes[word]) throw new Error(`${word} is explained twice`);
    const chars = [...word];
    if (chars.length === 1) {
      notes[word] = { vi };
      continue;
    }
    const given = glosses?.split(' + ');
    if (given && glosses !== '-' && given.length !== chars.length) throw new Error(`${word}: ${given.length} meanings for ${chars.length} characters`);
    const learnedWhole = glosses === '-' || new Set(chars).size === 1;
    const sum = learnedWhole ? undefined : chars.map((char, i) => `${char} ${given?.[i] ?? characters[char]?.meaning.split(/[;,]/)[0]}`).join(' + ');
    notes[word] = { vi, combine, sum };
  }
  return notes;
}
