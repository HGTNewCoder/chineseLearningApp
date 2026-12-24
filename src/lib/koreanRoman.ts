/**
 * Splits a romanized Korean word into one group per Hangul block, so learners can match the two:
 * 안녕하세요 + "annyeonghaseyo" → "an nyeong ha se yo". The groups follow the sound, like the
 * romanization itself: 한국어 is "han gu geo", because the ㄱ moves over to the empty ㅇ.
 */
const VOWELS = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];

/** How each first consonant (ㄱ ㄲ ㄴ …) can be spelled, sound changes included. Longest first. */
const ONSETS = [
  ['kk', 'g', 'k'], ['kk'], ['n', 'l'], ['tt', 'd', 't', 'j'], ['tt'], ['r', 'l', 'n'], ['m'], ['pp', 'b', 'p'], ['pp'],
  ['ss', 's'], ['ss'], [], ['jj', 'j', 'ch'], ['jj'], ['ch'], ['k'], ['t'], ['p'], ['ch', 'h', 'k', 't', 'p', ''],
];
/** What can move over to a silent ㅇ from the block before it. */
const LINKED = ['kk', 'ss', 'ch', 'g', 'k', 'n', 'd', 't', 'r', 'l', 'm', 'b', 'p', 's', 'j', 'h', ''];
const SILENT = 11;
const NG = 21;

const isBlock = (char: string) => char >= '가' && char <= '힣';

function splitWord(ko: string, roman: string): string {
  const blocks = [...ko].map((char) => {
    const code = char.charCodeAt(0) - 0xac00;
    return { onset: Math.floor(code / 588), vowel: VOWELS[Math.floor((code % 588) / 28)], coda: code % 28 };
  });
  const starts: number[] = [];
  let at = 0;
  for (const [i, block] of blocks.entries()) {
    const vowelAt = roman.indexOf(block.vowel, at);
    if (vowelAt < 0) return roman;
    let start = at;
    if (i > 0) {
      let between = roman.slice(at, vowelAt);
      // The "ng" of a final ㅇ never moves.
      if (blocks[i - 1].coda === NG && between.startsWith('ng')) between = between.slice(2);
      const onset = (block.onset === SILENT ? LINKED : ONSETS[block.onset]).find((o) => between.endsWith(o));
      if (onset === undefined) return roman;
      start = vowelAt - onset.length;
    }
    starts.push(start);
    at = vowelAt + block.vowel.length;
  }
  return starts.map((start, i) => roman.slice(start, starts[i + 1])).join(' ');
}

/** Anything that isn't plain Hangul blocks (a lone letter, a sound like "g / k") is returned as it is. */
export function splitRoman(ko: string, roman: string): string {
  const words = ko.split(' ');
  const parts = roman.split(' ');
  if (words.length !== parts.length || !words.every((word) => word && [...word].every(isBlock))) return roman;
  return words.map((word, i) => splitWord(word, parts[i])).join(' ');
}
