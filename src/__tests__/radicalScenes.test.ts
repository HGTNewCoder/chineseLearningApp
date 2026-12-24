import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { CHINESE_COURSE, COURSE_CHARACTERS } from '../data/chinese/source';
import { PICTURES } from '../lib/radicalPictures';
import { blend, buildRadical, RADICAL_LIST, radicalScenes, radicalsOf, resample } from '../lib/radicalScenes';

const require = createRequire(import.meta.url);
const strokes = (char: string) => (JSON.parse(readFileSync(require.resolve(`hanzi-writer-data/${char}.json`), 'utf8')) as { strokes: string[] }).strokes.length;

describe('radicals taught with a picture', () => {
  it.each(RADICAL_LIST.map((r) => [`${r.glyph} ${r.pinyin}`, r] as const))('%s has a drawing, strokes and examples', (_, entry) => {
    // buildRadical throws when an example does not have the radical.
    const radical = buildRadical(entry, COURSE_CHARACTERS);
    expect(PICTURES[entry.id]).toBeTruthy();
    expect(strokes(entry.glyph)).toBeGreaterThan(0);
    for (const e of radical.examples) expect(e.pinyin && e.meaning).toBeTruthy();
  });

  it('only shows another form for radicals that change shape', () => {
    const scenes = (id: string) => radicalScenes(buildRadical(RADICAL_LIST.find((r) => r.id === id)!, COURSE_CHARACTERS));
    expect(scenes('人')).toEqual(['picture', 'write', 'side', 'examples']);
    expect(scenes('木')).toEqual(['picture', 'write', 'examples']);
  });

  it('teaches each one once in HSK 1, before the first word that has it', () => {
    const found = CHINESE_COURSE.units.filter((u) => u.level === 'HSK 1').flatMap((u) => u.lessons.flatMap((l) => (l.radicals ?? []).map((r) => ({ id: r.radical.id, slug: l.slug, word: l.words[r.before].text }))));
    expect(found.map((f) => f.id).sort()).toEqual(RADICAL_LIST.map((r) => r.id).sort());
    expect(found.slice(0, 3)).toEqual([
      { id: '女', slug: 'tones', word: '好' },
      { id: '子', slug: 'tones', word: '好' },
      { id: '人', slug: 'tones', word: '你好' },
    ]);
  });

  it('tells radicals that look the same apart', () => {
    const ids = (char: string) => radicalsOf(char, COURSE_CHARACTERS[char]).map((r) => r.id);
    expect(ids('脸')).toEqual(['ròu']);
    expect(ids('明')).toEqual(['日', 'yuè']);
    expect(ids('都')).toEqual(['yì']);
    expect(ids('院')).toEqual(['fù']);
    expect(ids('月')).toEqual(['yuè']);
  });

  it('blends two lines point by point', () => {
    const line = resample([[0, 0], [10, 0], [10, 10]], 5);
    expect(line).toEqual([[0, 0], [5, 0], [10, 0], [10, 5], [10, 10]]);
    expect(blend([[0, 0]], [[10, 20]], 0.5)).toEqual([[5, 10]]);
  });
});
