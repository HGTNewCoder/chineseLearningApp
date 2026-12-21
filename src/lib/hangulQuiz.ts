import { ALL_HANGUL_ITEMS, unitOfItem, type HangulItem, type HangulUnit } from './hangul';

/**
 * Multiple-choice reading questions for the Hangul course. All builders take `random`
 * (defaults to Math.random) so tests can make them deterministic.
 *
 * - read:   see the letter or word, pick how it is read (romanization).
 * - listen: hear it, pick the matching letter or word. Only offered when a Korean voice exists.
 * - spell:  see a word's romanization and meaning, build it from syllable tiles. `options` are
 *           the tiles (a syllable can appear twice, as in 요요) and `answer` is the whole word.
 */
export type QuestionKind = 'read' | 'listen' | 'spell';

export interface Question {
  kind: QuestionKind;
  item: HangulItem;
  options: string[];
  answer: string;
  /** For spell questions: what to build. */
  word?: SpellWord;
}

export interface SpellWord {
  word: string;
  roman: string;
  meaning: string;
}

/** The word an item can be spelled with: the item itself when it is a word, else its example. Needs two syllables or more. */
export function spellWordOf(item: HangulItem): SpellWord | null {
  const candidate = item.meaning ? { word: item.text, roman: item.roman, meaning: item.meaning } : item.example;
  return candidate && [...candidate.word].length >= 2 ? candidate : null;
}

const SPELL_WORDS = ALL_HANGUL_ITEMS.map(spellWordOf).filter((w): w is SpellWord => w !== null);

export const OPTION_COUNT = 4;
type Random = () => number;

export function shuffle<T>(list: readonly T[], random: Random = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A single letter (jamo) rather than a syllable block or word. */
export const isLetter = (item: HangulItem) => /^[\u3131-\u318e]$/.test(item.text);

const valueOf = (item: HangulItem, kind: QuestionKind) => (kind === 'read' ? item.roman : item.text);

/** Vowels most speakers no longer tell apart by ear: ㅐ/ㅔ, ㅒ/ㅖ and ㅙ/ㅚ/ㅞ. */
const SAME_SOUND: Record<string, string> = { 애: '에', 얘: '예', 왜: '웨', 외: '웨' };
export const soundKey = (item: HangulItem) => SAME_SOUND[item.say] ?? item.say;

/** ㅇ is silent at the start of a syllable, so it can't be picked out by ear. */
export const canListen = (item: HangulItem) => item.text !== 'ㅇ';

/** Wrong answers: first from the same unit, then from items of the same shape (letters with letters). */
function distractors(item: HangulItem, kind: QuestionKind, random: Random): string[] {
  const answer = valueOf(item, kind);
  const sameUnit = unitOfItem(item.id)?.items ?? [];
  const sameShape = ALL_HANGUL_ITEMS.filter((other) => isLetter(other) === isLetter(item));
  const picked: HangulItem[] = [];
  for (const pool of [shuffle(sameUnit, random), shuffle(sameShape, random)]) {
    for (const other of pool) {
      if (picked.length === OPTION_COUNT - 1) break;
      const value = valueOf(other, kind);
      if (value === answer || picked.some((p) => valueOf(p, kind) === value)) continue;
      // A listening question must never offer two answers that sound alike.
      if (kind === 'listen' && [item, ...picked].some((p) => soundKey(p) === soundKey(other))) continue;
      picked.push(other);
    }
  }
  return picked.map((p) => valueOf(p, kind));
}

export function buildQuestion(item: HangulItem, kind: QuestionKind, random: Random = Math.random): Question {
  const answer = valueOf(item, kind);
  return { kind, item, answer, options: shuffle([answer, ...distractors(item, kind, random)], random) };
}

/** Tiles: the word's syllables plus at least two that don't belong, taken from other words. */
export function buildSpellQuestion(item: HangulItem, random: Random = Math.random): Question | null {
  const word = spellWordOf(item);
  if (!word) return null;
  const syllables = [...word.word];
  const extra = Math.max(2, OPTION_COUNT - syllables.length);
  const pool = [...new Set(shuffle(SPELL_WORDS, random).flatMap((w) => [...w.word]))].filter((s) => !syllables.includes(s));
  return { kind: 'spell', item, answer: word.word, word, options: shuffle([...syllables, ...pool.slice(0, extra)], random) };
}

/** How many words each unit quiz asks to build from tiles. */
export const SPELL_PER_UNIT = 3;

/** Every item once as a reading question, plus listening questions for about half of them. */
export function buildUnitQuiz(unit: HangulUnit, { listen, random = Math.random }: { listen: boolean; random?: Random }): Question[] {
  const read = unit.items.map((item) => buildQuestion(item, 'read', random));
  const heard = listen
    ? shuffle(unit.items.filter(canListen), random)
        .slice(0, Math.ceil(unit.items.length / 2))
        .map((item) => buildQuestion(item, 'listen', random))
    : [];
  const spelled = shuffle(unit.items, random)
    .map((item) => buildSpellQuestion(item, random))
    .filter((q): q is Question => q !== null)
    .slice(0, SPELL_PER_UNIT);
  return shuffle([...read, ...heard, ...spelled], random);
}

/** One question per review card id: about a third listening (when a voice exists), some spelling, the rest reading. */
export function buildReviewQuiz(ids: string[], { listen, random = Math.random }: { listen: boolean; random?: Random }): Question[] {
  return ids.flatMap((id) => {
    const item = ALL_HANGUL_ITEMS.find((i) => i.id === id);
    if (!item) return [];
    const roll = random();
    if (listen && canListen(item) && roll < 1 / 3) return [buildQuestion(item, 'listen', random)];
    const spell = roll > 0.8 ? buildSpellQuestion(item, random) : null;
    return [spell ?? buildQuestion(item, 'read', random)];
  });
}
