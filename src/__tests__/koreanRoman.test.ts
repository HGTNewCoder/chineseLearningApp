import { ALL_HANGUL_ITEMS } from '../lib/hangul';
import { COURSE_ITEMS } from '../lib/koreanCourse';
import { splitRoman } from '../lib/koreanRoman';

describe('splitRoman', () => {
  it.each([
    ['안녕하세요', 'annyeonghaseyo', 'an nyeong ha se yo'],
    ['안녕히 가세요', 'annyeonghi gaseyo', 'an nyeong hi ga se yo'],
    ['한국어', 'hangugeo', 'han gu geo'],
    ['고양이', 'goyangi', 'go yang i'],
    ['친구', 'chingu', 'chin gu'],
    ['괜찮아요', 'gwaenchanayo', 'gwaen cha na yo'],
    ['축하하다', 'chukahada', 'chu ka ha da'],
    ['떡볶이', 'tteokbokki', 'tteok bo kki'],
    ['작년', 'jangnyeon', 'jang nyeon'],
    ['같이', 'gachi', 'ga chi'],
    ['아이', 'ai', 'a i'],
    ['물', 'mul', 'mul'],
  ])('splits %s', (ko, roman, split) => expect(splitRoman(ko, roman)).toBe(split));

  it('leaves lone letters alone', () => expect(splitRoman('ㄱ', 'g / k')).toBe('g / k'));

  it('gives every taught word one group per Hangul block', () => {
    const words = [
      ...COURSE_ITEMS.map((i) => [i.text, i.roman]),
      ...ALL_HANGUL_ITEMS.filter((i) => i.meaning).map((i) => [i.text, i.roman]),
      ...ALL_HANGUL_ITEMS.flatMap((i) => (i.example ? [[i.example.word, i.example.roman]] : [])),
    ];
    const wrong = words.filter(([ko, roman]) => roman.split(' ').length !== [...ko.replace(/ /g, '')].length);
    expect(wrong).toEqual([]);
  });
});
