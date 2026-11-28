import lessons from '../data/lessons.json';
import { wordRadicals } from '../lib/radicals';

describe('dictionary radicals', () => {
  it('preserves reading order, simplified forms and glosses for common variants', () => {
    const result = wordRadicals('汉语');
    expect(result.map(({ character, radical }) => [character, radical])).toEqual([['汉', '水'], ['语', '讠']]);
    expect(result[0].gloss).toContain('氵');
    expect(result[1].gloss).toContain('lời nói');
  });

  it('distinguishes visually similar radicals', () => {
    expect(wordRadicals('脑').at(0)?.radical).toBe('肉');
    expect(wordRadicals('月').at(0)?.radical).toBe('月');
    expect(wordRadicals('都').at(0)?.radical).toBe('邑');
    expect(wordRadicals('院').at(0)?.radical).toBe('阜');
  });

  it('shows repeated characters once and skips unknown symbols', () => {
    expect(wordRadicals('爸爸!').map((entry) => entry.character)).toEqual(['爸']);
    expect(wordRadicals('')).toEqual([]);
  });

  it('provides a Vietnamese gloss for every character used in HSK lessons', () => {
    const characters = new Set(lessons.flatMap((lesson) => lesson.wordIds.flatMap((word) => [...word])));
    const missing = [...characters].filter((character) => !wordRadicals(character)[0]?.gloss);
    expect(missing).toEqual([]);
  });
});
