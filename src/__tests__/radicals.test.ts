import lessons from '../data/lessons.json';
import { lessonRadicals, wordRadicals } from '../lib/radicals';
import { radicalDirectory, searchRadicals } from '../lib/radical-directory';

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

  it('omits simple and standalone glyphs from lessons without removing dictionary entries', () => {
    expect(lessonRadicals('三木水月青鱼')).toEqual([]);
    expect(lessonRadicals('三棵树').map(note => note.character)).toEqual(['棵', '树']);
    expect(wordRadicals('三')).toHaveLength(1);
  });

  it('covers every Kangxi radical with two distinct glossed vocabulary examples', () => {
    expect(radicalDirectory).toHaveLength(214);
    for (const entry of radicalDirectory) {
      expect(entry.words.length).toBeGreaterThanOrEqual(2);
      expect(new Set(entry.words.map(([word]) => word)).size).toBe(entry.words.length);
      expect(entry.gloss).toMatch(/\S/);
      for (const fields of entry.words) {
        expect(fields).toHaveLength(3);
        expect(fields.every(field => field.trim().length)).toBe(true);
      }
    }
  });

  it('finds variants, Vietnamese glosses and examples with stroke filtering', () => {
    expect(searchRadicals('moc', 4).map(r => r.glyph)).toContain('木');
    expect(searchRadicals('氵').map(r => r.glyph)).toContain('水');
    expect(searchRadicals('花朵', 6).map(r => r.glyph)).toEqual(['艸']);
    expect(searchRadicals('森林', 4).map(r => r.glyph)).toEqual(['木']);
    expect(searchRadicals('214')[0].glyph).toBe('龠');
    expect(searchRadicals('moc', 17)).toEqual([]);
  });
});
