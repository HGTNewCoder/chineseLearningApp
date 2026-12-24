import { describe, expect, it } from 'vitest';
import { COURSE_CHARACTERS } from '../data/chinese/source';

const names = (char: string) => COURSE_CHARACTERS[char].parts!.map((p) => p.name);

describe('names of character parts', () => {
  it('names parts in pinyin', () => {
    expect(names('您')).toEqual(['Chữ nǐ', 'Bộ xīn']);
    expect(names('请')).toEqual(['Bộ yán', 'Chữ qīng']);
  });

  it('tells radicals with the same shape apart', () => {
    expect(names('脸')[0]).toBe('Bộ ròu');
    expect(names('明')[1]).toBe('Bộ yuè');
    expect(names('都')[1]).toBe('Bộ yì');
    expect(names('频')[0]).toBe('Chữ bù');
  });

  it('leaves no Sino-Vietnamese name anywhere', () => {
    const left = Object.entries(COURSE_CHARACTERS).filter(([, { story = '', parts = [] }]) =>
      [story, ...parts.map((p) => p.name)].some((text) => /(Bộ|Chữ|bộ|chữ) \p{Lu}/u.test(text)),
    );
    expect(left.map(([char, note]) => [char, note.story, note.parts?.map((p) => p.name)])).toEqual([]);
  });
});
