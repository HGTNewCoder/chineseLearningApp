import type { CharNote, CharPart } from '../data/chinese/characters';
import type { WordNote } from '../data/chinese/words';
import type { CourseLesson, CourseWord, Line } from './course';

/**
 * Turns a word into the scenes of its short animation: write each character, color its parts one by one,
 * bring them together, then show the whole word. A one-character word has no closing scene: its first scene
 * already shows the pinyin and meaning.
 */
export type Scene =
  | { kind: 'write'; char: string; note?: CharNote; caption: string }
  | { kind: 'part'; char: string; note: CharNote; part: CharPart; caption: string }
  | { kind: 'merge'; char: string; note: CharNote; caption: string }
  /** A character taken apart in an earlier lesson: a short reminder instead of the full story. */
  | { kind: 'recall'; char: string; note: CharNote; caption: string }
  | { kind: 'word'; caption: string };

const isHan = (char: string) => /\p{Script=Han}/u.test(char);

/** Notes of the units loaded so far. They come with each unit, so a lesson only downloads what it shows. */
const characters = new Map<string, CharNote>();
const words = new Map<string, WordNote>();
export function registerNotes(notes: { characters: Record<string, CharNote>; words: Record<string, WordNote> }) {
  for (const [char, note] of Object.entries(notes.characters)) characters.set(char, note);
  for (const [word, note] of Object.entries(notes.words)) words.set(word, note);
}
export const charNote = (char: string) => characters.get(char);
export const wordNote = (word: string) => words.get(word);

function partCaption({ glyph, name, role, meaning, read }: CharPart): string {
  if (role === 'sound') return `${name} (${glyph}): phần gợi âm${name.endsWith(` ${read}`) ? '' : `, đọc là ${read}`}.`;
  if (role === 'form') return `${name} (${glyph}): ${meaning}.`;
  return `${name} (${glyph}): phần gợi nghĩa, nghĩa là ${meaning}.`;
}

/** `known` holds characters explained in earlier lessons; they get a reminder unless `full` is set. */
export function wordScenes(word: string, known: ReadonlySet<string> = new Set(), full = false): Scene[] {
  const scenes: Scene[] = [];
  for (const char of new Set([...word].filter(isHan))) {
    const note = charNote(char);
    if (!note) {
      scenes.push({ kind: 'write', char, caption: '' });
      continue;
    }
    if (note.parts && known.has(char) && !full) {
      scenes.push({ kind: 'recall', char, note, caption: `Nhắc lại: ${note.parts.map((p) => p.glyph).join(' + ')} = ${char}, ${note.meaning}.` });
      continue;
    }
    if (!note.parts) {
      scenes.push({ kind: 'write', char, note, caption: note.story ?? '' });
      continue;
    }
    scenes.push({ kind: 'write', char, note, caption: '' });
    for (const part of note.parts) scenes.push({ kind: 'part', char, note, part, caption: partCaption(part) });
    scenes.push({ kind: 'merge', char, note, caption: note.mnemonic ? `Mẹo nhớ: ${note.story}` : note.story! });
  }
  if ([...word].length > 1) scenes.push({ kind: 'word', caption: wordNote(word)?.combine ?? '' });
  return scenes;
}

/** How long a scene stays up before the next one, in ms. Writing takes longer for more strokes. */
export function sceneDuration(scene: Scene, strokes = 0): number {
  // The first scene of a character also shows its pinyin and meaning.
  const reading = (scene.kind === 'write' ? 2600 : 1600) + scene.caption.length * 50;
  return scene.kind === 'write' ? Math.max(strokes * STROKE_MS + 900, reading) : reading;
}
export const STROKE_MS = 380;

/** Characters met in the words before this one: earlier lessons, and earlier in this lesson. */
export function knownCharacters(lesson: CourseLesson, wordIndex: number): Set<string> {
  return new Set([...(lesson.known ?? ''), ...lesson.words.slice(0, wordIndex).flatMap((w) => [...w.text])]);
}

export interface Segment {
  text: string;
  /** Set when this stretch is a new word of the lesson. */
  word?: CourseWord;
}

/** Splits a dialogue line so the lesson's new words can be marked. Punctuation stays with the plain text. */
export function markNewWords(line: Line, words: CourseWord[]): Segment[] {
  const segments: Segment[] = [];
  const plain = (text: string) => {
    if (!text) return;
    const last = segments.at(-1);
    if (last && !last.word) last.text += text;
    else segments.push({ text });
  };
  let at = 0;
  for (const token of line.words ?? []) {
    const start = line.text.indexOf(token, at);
    if (start < 0) continue;
    plain(line.text.slice(at, start));
    const word = words.find((w) => w.text === token);
    if (word) segments.push({ text: token, word });
    else plain(token);
    at = start + token.length;
  }
  plain(line.text.slice(at));
  return segments;
}
