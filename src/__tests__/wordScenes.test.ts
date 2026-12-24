import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import hsk1 from '../data/hsk1-words.json';
import hsk2 from '../data/hsk2-words.json';
import { CHINESE_COURSE, COURSE_CHARACTERS as CHARACTERS, COURSE_WORDS as WORD_NOTES, getChineseLesson, LEVEL_WORDS } from '../data/chinese/source';
import { knownCharacters, markNewWords, registerNotes, sceneDuration, wordScenes } from '../lib/wordScenes';

registerNotes({ characters: CHARACTERS, words: WORD_NOTES });

const require = createRequire(import.meta.url);
const strokeCount = (char: string) => (JSON.parse(readFileSync(require.resolve(`hanzi-writer-data/${char}.json`), 'utf8')) as { strokes: string[] }).strokes.length;

describe('character notes', () => {
  it.each(Object.entries(CHARACTERS))('%s has parts that cover each stroke once, and a story', (char, note) => {
    if (!note.parts) return;
    expect(note.parts.length).toBeGreaterThanOrEqual(2);
    expect(note.parts.flatMap((p) => p.strokes).sort((a, b) => a - b)).toEqual(Array.from({ length: strokeCount(char) }, (_, i) => i));
    expect(note.story).toBeTruthy();
    for (const part of note.parts) {
      // A sound part only says how it is read; it never gets a meaning.
      if (part.role === 'sound') expect([!!part.read, part.meaning]).toEqual([true, undefined]);
      else expect(part.meaning).toBeTruthy();
    }
  });

  it('covers every word of the course and nothing else', () => {
    const words = Object.values(LEVEL_WORDS).flat();
    expect(Object.keys(WORD_NOTES).sort()).toEqual([...words].sort());
    expect(Object.keys(CHARACTERS).sort()).toEqual([...new Set(words.join(''))].sort());
    for (const word of words) {
      expect(WORD_NOTES[word].vi, word).toBeTruthy();
      // Longer words say how their characters add up.
      expect(!!WORD_NOTES[word].combine, word).toBe(word.length > 1);
    }
  });

  it('adds up a word with the meaning each character has in it', () => {
    expect(WORD_NOTES['休息'].sum).toBe('休 nghỉ + 息 hơi thở');
    expect(WORD_NOTES['面包'].sum).toBe('面 bột mì + 包 bọc');
    expect(WORD_NOTES['杯子'].sum).toBe('杯 cốc + 子 hậu tố');
    for (const whole of ['对不起', '妈妈', '我']) expect(WORD_NOTES[whole].sum).toBeUndefined();
    // Every sum spells the word it explains.
    for (const [word, { sum }] of Object.entries(WORD_NOTES)) if (sum) expect(sum.match(/\p{Script=Han}/gu)!.join('')).toBe(word);
  });

  it('gives a one-character word the same pinyin as the word list', () => {
    // Characters read differently inside a word keep the reading from that word.
    const lists = { ...hsk1, ...hsk2 } as unknown as Record<string, [string, string]>;
    for (const [char, note] of Object.entries(CHARACTERS)) if (lists[char]) expect(note.pinyin, char).toBe(lists[char][0].toLowerCase());
  });
});

describe('word scenes', () => {
  it('writes, colors each part, joins them, then shows the word', () => {
    expect(wordScenes('休息').map((s) => s.kind)).toEqual(['write', 'part', 'part', 'merge', 'write', 'part', 'part', 'merge', 'word']);
    expect(wordScenes('休息')[3].caption).toBe('Người dựa vào gốc cây, tức là nghỉ ngơi.');
  });

  it('does not take apart characters that must be memorized or are not in the course', () => {
    expect(wordScenes('我').map((s) => s.kind)).toEqual(['write']);
    expect(wordScenes('龙飞').map((s) => s.kind)).toEqual(['write', 'write', 'word']);
  });

  it('only reminds of characters met before, unless asked for the full story', () => {
    expect(wordScenes('请问', new Set('请')).map((s) => s.kind)).toEqual(['recall', 'write', 'part', 'part', 'merge', 'word']);
    expect(wordScenes('请问', new Set('请'), true)).toHaveLength(9);
  });

  it('has no closing scene for one-character words, whose first scene shows the meaning', () => {
    expect(wordScenes('的')).toMatchObject([{ kind: 'write', caption: '' }]);
    expect(wordScenes('妈').map((s) => s.kind)).toEqual(['write', 'part', 'part', 'merge']);
    expect(wordScenes('妈', new Set('妈')).map((s) => s.kind)).toEqual(['recall']);
  });

  it('labels made-up stories as memory aids', () => {
    expect(wordScenes('字')[3].caption).toMatch(/^Mẹo nhớ: /);
  });

  it('explains a repeated character once and gives long strokes time to finish', () => {
    expect(wordScenes('妈妈').map((s) => s.kind)).toEqual(['write', 'part', 'part', 'merge', 'word']);
    expect(sceneDuration({ kind: 'write', char: '我', caption: '' }, 20)).toBeGreaterThan(20 * 380);
  });

  it('knows the characters of earlier lessons and earlier words', () => {
    const lesson = getChineseLesson('to-be')!;
    expect(knownCharacters(lesson, 0).has('是')).toBe(false);
    expect(knownCharacters(lesson, 1).has('是')).toBe(true);
    // 学生 was taught before 学校.
    const later = CHINESE_COURSE.lessons.find((l) => l.words.some((w) => w.text === '学校'))!;
    expect(knownCharacters(later, 0).has('学')).toBe(true);
  });
});

describe('new words in the dialogue', () => {
  it('marks only the new words and keeps the line intact', () => {
    const { dialogue, words } = getChineseLesson('name')!;
    const segments = markNewWords(dialogue[0], words);
    expect(segments.filter((s) => s.word).map((s) => s.text)).toEqual(['请问', '你', '叫', '什么', '名字']);
    for (const lesson of CHINESE_COURSE.lessons)
      for (const line of lesson.dialogue) expect(markNewWords(line, lesson.words).map((s) => s.text).join('')).toBe(line.text);
  });
});
