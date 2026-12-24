import { describe, expect, it } from 'vitest';
import { levelWords, parseCharacters, parseLessons, parseWordNotes, sentence } from '../lib/chineseSource';

const known = new Set(['我', '是', '学生', '三', '个', '人', '个人', '得', '走', '了', '好', '起来', '起', '来']);
// Gives the words their pinyin.
levelWords(3);
const read = (zh: string) => sentence(zh, 'x', known, 'here');

describe('sentence', () => {
  it('splits text into the fewest known words and gives them pinyin', () => {
    expect(read('我是学生。')).toMatchObject({ text: '我是学生。', words: ['我', '是', '学生'], roman: 'Wǒ shì xué sheng.' });
    expect(read('大明起来了').words).toEqual(['大明', '起来', '了']);
  });

  it('never reads "three people" as 三 + 个人', () => {
    expect(read('三个人').words).toEqual(['三', '个', '人']);
  });

  it('lets a space break words and braces set a reading', () => {
    expect(read('我得{děi}走了').roman).toBe('Wǒ děi zǒu le');
    expect(read('起 来').words).toEqual(['起', '来']);
  });

  it('names the word that was not taught yet', () => {
    expect(() => read('我爱学生')).toThrow(/here: .*爱/);
  });
});

describe('course text files', () => {
  it('reads a lesson', () => {
    const source = ['@ u | Unit | About', '# a | Title | Goal', '~ 是', '^ 1 2', '> Why.', '+ Row | 是', '* 好', '= 我是学生。 | I am a student.', '大明: 好。 | Good.', '? 我 ___ 学生。 | I am a student. | 是 / 好 / 走 | Note', '% Good | 好 / 是'].join('\n');
    const [unit] = parseLessons(source, 'HSK 3', { 好: ['hǎo', 'good'] }, new Set(known));
    expect(unit).toMatchObject({ slug: 'u', level: 'HSK 3' });
    expect(unit.lessons[0]).toMatchObject({ slug: 'a', review: false, grammar: [1, 2], words: [{ text: '好', roman: 'hǎo' }], dialogue: [{ who: '大明' }] });
    expect(unit.lessons[0].practice[0]).toMatchObject({ kind: 'fill', text: '我___学生。', roman: 'Wǒ shì xué sheng.', note: 'Note' });
  });

  it('reads character notes', () => {
    const { 晴, 又 } = parseCharacters('晴 | qíng | trời nắng | 日 + 青~Thanh:qīng | Trời có nắng.\n又 | yòu | lại | - | * Bàn tay.');
    expect(晴.parts).toMatchObject([{ glyph: '日', role: 'meaning', strokes: [0, 1, 2, 3] }, { name: 'Chữ Thanh', role: 'sound', read: 'qīng', strokes: [4, 5, 6, 7, 8, 9, 10, 11] }]);
    expect(又).toEqual({ pinyin: 'yòu', meaning: 'lại', story: 'Bàn tay.', mnemonic: true });
  });

  it('adds up words from the meaning of their characters', () => {
    const chars = parseCharacters('安 | ān | yên ổn; an\n静 | jìng | lặng');
    expect(parseWordNotes('安静 | yên tĩnh | Yên và lặng.', chars).安静.sum).toBe('安 yên ổn + 静 lặng');
    expect(parseWordNotes('安静 | yên tĩnh | Yên. | yên + im', chars).安静.sum).toBe('安 yên + 静 im');
    expect(parseWordNotes('安静 | yên tĩnh | Yên. | -', chars).安静.sum).toBeUndefined();
  });
});
