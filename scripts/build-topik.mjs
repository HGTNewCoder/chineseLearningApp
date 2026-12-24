// Generates the Korean vocabulary, TOPIK levels 1–6 (run once; output is committed):
//   src/data/topik.json          word index per level, bundled with the Korean pages
//   public/vocab/topik<N>.json   full word details per level, fetched on demand
// Source: 한국어기초사전 (Basic Korean Dictionary), National Institute of Korean Language, CC BY-SA 2.0 KR.
//   Get the XML files from https://github.com/spellcheck-ko/korean-dict-nikl (folder krdict).
// Usage: node scripts/build-topik.mjs path/to/krdict
//
// There is no official TOPIK word list per level. The dictionary marks words beginner, intermediate
// or advanced; each band is split in two by how often its words appear in the dictionary's own
// example sentences. Level sizes follow the national standard curriculum for Korean (국제 통용 한국어
// 표준 교육과정), except that level 2 keeps every remaining beginner word.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
if (!source) throw new Error('Supply the folder with the krdict XML files.');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BANDS = [
  { name: '초급', levels: [1, 2], sizes: [735, Infinity] },
  { name: '중급', levels: [3, 4], sizes: [1655, 2200] },
  { name: '고급', levels: [5, 6], sizes: [2365, 2580] },
];
const LESSON_WORDS = 10;

const ONSET = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const VOWEL = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const CODA = { 0: '', 1: 'k', 4: 'n', 7: 't', 8: 'l', 16: 'm', 17: 'p', 21: 'ng' };
/** Tense consonants and the plain letters they come from: Revised Romanization ignores this change. */
const PLAIN = { 1: 0, 4: 3, 8: 7, 10: 9, 13: 12 };
const TENSE_CODA = new Set([2, 20]); // ㄲ ㅆ
const parts = (block) => {
  const code = block.charCodeAt(0) - 0xac00;
  return [Math.floor(code / 588), Math.floor((code % 588) / 28), code % 28];
};

/** Final consonants as they are said on their own: ㅅ ㅈ ㅊ ㅌ ㅎ → ㄷ, ㅋ → ㄱ, ㅍ → ㅂ. */
const FINAL = { 19: 7, 22: 7, 23: 7, 25: 7, 27: 7, 24: 1, 26: 17 };
/** The same consonant at the start of the next block, for linking. */
const LINK = { 1: 0, 4: 2, 7: 3, 8: 5, 16: 6, 17: 7, 19: 9, 22: 12, 23: 14, 24: 15, 25: 16, 26: 17 };
const NASAL = { 1: 21, 7: 4, 17: 16 };

/** The dictionary gives no pronunciation for loanwords, which are said as spelled apart from these changes. */
function sayAsSpelled(word) {
  const blocks = [...word].map(parts);
  for (let i = 0; i < blocks.length; i++) {
    const next = blocks[i + 1];
    if (next?.[0] === 11 && blocks[i][2] in LINK) {
      next[0] = LINK[blocks[i][2]];
      blocks[i][2] = 0;
      continue;
    }
    blocks[i][2] = FINAL[blocks[i][2]] ?? blocks[i][2];
    if (next && blocks[i][2] in NASAL && [2, 5, 6].includes(next[0])) {
      blocks[i][2] = NASAL[blocks[i][2]];
      if (next[0] === 5) next[0] = 2;
    }
  }
  return blocks.map(([o, v, c]) => String.fromCharCode(0xac00 + o * 588 + v * 28 + c)).join('');
}

/** Revised Romanization from the dictionary's pronunciation, one group per Hangul block. */
function romanize(word, pronunciation) {
  const sound = pronunciation.replace(/[^가-힣]/g, '') || sayAsSpelled(word);
  if (sound.length !== word.length) return null;
  const written = [...word].map(parts);
  const said = [...sound].map(parts);
  const groups = said.map(([onset, vowel, coda], i) => {
    if (!(coda in CODA)) return null;
    let first = onset;
    const linked = written[i][0] === 11 && i > 0 && TENSE_CODA.has(written[i - 1][2]);
    if (first in PLAIN && written[i][0] !== first && !linked) first = PLAIN[first];
    const letter = first === 5 && i > 0 && said[i - 1][2] === 8 ? 'l' : ONSET[first];
    // Vowels follow the spelling: the dictionary lists 의 and 예 with looser everyday variants.
    return letter + VOWEL[written[i][1]] + CODA[coda];
  });
  return groups.includes(null) ? null : groups.join(' ');
}

const decode = (text) => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&amp;/g, '&');
const attr = (text, name) => decode(new RegExp(`att="${name}" val="([^"]*)"`).exec(text)?.[1] ?? '').trim();

/** The first few English words for a sense, with "to" before verbs. */
function gloss(entry, roman) {
  const sense = entry.slice(entry.indexOf('<Sense '));
  const english = /val="영어" \/>([\s\S]*?)<\/Equivalent>/.exec(sense)?.[1] ?? '';
  const lemma = attr(english, 'lemma');
  if (!lemma || /no equivalent/i.test(lemma)) return '';
  const senses = [...new Set(lemma.split(/[;,]\s*/).map((s) => s.trim()).filter(Boolean))].slice(0, 3);
  const verb = attr(entry, 'partOfSpeech') === '동사';
  // A bare transliteration explains nothing.
  if (senses.every((s) => s.replace(/[\s-]/g, '') === roman?.replace(/ /g, ''))) return '';
  return senses.map((s) => (verb && !/^(to|be) /.test(s) ? `to ${s}` : s)).join('; ');
}

// Senses the dictionary only transliterates (년 "nyeon"), or whose first word misses the everyday meaning.
const OVERRIDES = {
  년: 'year', 번: 'time; number', 분: 'minute; person (polite)', 시: "o'clock; hour", 살: 'years old', 개: 'dog; (counter for things)',
  명: '(counter for people)', 마리: '(counter for animals)', 잔: 'cup; glass (of a drink)', 권: '(counter for books)', 장: '(counter for flat things)',
  대: '(counter for machines and vehicles)', 병: 'bottle; illness', 원: 'won (Korean currency)', 월: 'month (of the year)', 일: 'work; matter; day',
  층: 'floor; story', 것: 'thing', 거: 'thing (spoken form of 것)', 수: 'way; ability; number', 때: 'time; when', 주다: 'to give', 보다: 'to see; to watch; to look at',
  갖다: 'to have; to hold', 집들이하다: 'to have a housewarming party', 후: 'after; later', 주일: 'week', 호: 'number (room, issue)', 송이: '(counter for flowers)',
  벌: '(counter for clothes)', 켤레: '(counter for pairs of shoes)', 씨: 'Mr.; Ms. (after a name)', 등: 'back (of the body); and so on', 데: 'place; (in) the case of',
  그거: 'that; that thing', 그것: 'that; that thing', 그분: 'that person (polite)', 너: 'you (to a friend)', 누구: 'who', 돌: 'stone; first birthday',
  번째: '(-th: makes first, second, third…)', 싶다: 'to want (to do)', 않다: 'to not (do)', 이틀: 'two days', 인분: 'serving (of food)', 중: 'middle; during; among',
  지: 'since (with a length of time)', 절: 'temple; bow', 한복: 'traditional Korean clothes', 한식: 'Korean food', 한옥: 'traditional Korean house',
  회: 'raw fish; (counter for times)', 갈비: 'ribs', 세배: 'New Year’s bow', 소주: 'soju', 무궁화: 'rose of Sharon', 파이팅: 'go!; you can do it!', 커피: 'coffee',
  팝: 'pop music', 팝송: 'pop song', 어떻다: 'how; what (something is like)', 김: 'dried seaweed; steam', 코코아: 'cocoa', 데이트하다: 'to go on a date',
  돌잔치: 'first birthday party', 그렇게: 'like that; so', 이렇게: 'like this', 걸다: 'to hang; to call (by phone)', 마음: 'heart; mind', 저렇게: 'like that (over there)', 멜론: 'melon', 뉴스: 'news', 햄: 'ham', 티: 'T-shirt; hint',
};
/** Pronunciations people actually use where the dictionary lists the formal one first. */
const ROMAN = { 맛있다: 'ma sit da', 멋있다: 'meo sit da' };
/** People's names in the dictionary's example sentences, not uses of the word. */
const NAMES = new Set(['지수', '승규', '민준', '유민', '영수']);
/** Endings that show a one-syllable match is really that noun. */
const PARTICLE = /^(은|는|이|가|을|를|에|에서|에게|의|도|로|으로|와|과|만|까지|부터|이다|입니다)?$/;

const words = new Map();
const forms = new Map();
const examples = [];
/** A form counts toward its most basic word: 가 is more often 가다 than the noun for "edge". */
const addForm = (form, lemma, rank) => {
  if (!forms.has(form) || forms.get(form).rank > rank) forms.set(form, { lemma, rank });
};
for (const file of readdirSync(source).filter((f) => f.endsWith('.xml')).sort()) {
  for (const entry of readFileSync(join(source, file), 'utf8').split('<LexicalEntry ').slice(1)) {
    const text = attr(entry, 'writtenForm');
    if (attr(entry, 'lexicalUnit') !== '단어' || !/^[가-힣]+$/.test(text)) continue;
    for (const match of entry.matchAll(/att="example" val="([^"]*)"/g)) examples.push(match[1]);
    const band = BANDS.findIndex((b) => b.name === attr(entry, 'vocabularyLevel'));
    const rank = band < 0 ? BANDS.length : band;
    addForm(text, text, rank);
    // Inflected forms listed by the dictionary count toward their verb.
    if (/^(동사|형용사)$/.test(attr(entry, 'partOfSpeech'))) {
      if (text.length > 2) addForm(text.slice(0, -1), text, rank);
      for (const form of entry.matchAll(/att="writtenForm" val="([가-힣]+)"/g)) addForm(form[1], text, rank);
    }
    const roman = ROMAN[text] ?? romanize(text, attr(entry, 'pronunciation'));
    const english = OVERRIDES[text] ?? gloss(entry, roman);
    if (band < 0 || !english || !roman) continue;
    const known = words.get(text);
    if (!known || band < known.band) words.set(text, { band, roman, english: [english] });
    else if (band === known.band && known.english.length < 2 && !known.english.includes(english)) known.english.push(english);
  }
}

// Advanced nouns that look like an everyday phrase (수가 is 수 + 가, 위해 is from 위하다) would score that
// phrase's uses, so they are not counted.
const LOOKALIKES = new Set(['위해', '대해', '인해', '입고', '하자', '만난', '내가다', '그렇지', '들']);
const isPhrase = (text) =>
  LOOKALIKES.has(text) ||
  (text.length === 2 && PARTICLE.test(text[1]) && (words.get(text[0])?.band ?? BANDS.length) < (words.get(text)?.band ?? 0));

// How often each word appears: the longest known word at the start of every token.
const counts = new Map();
for (const example of examples) {
  for (const token of example.split(/[^가-힣]+/)) {
    for (let n = token.length; n > 0; n--) {
      const found = forms.get(token.slice(0, n));
      if (!found) continue;
      const { lemma } = found;
      if (NAMES.has(lemma) || isPhrase(lemma) || (lemma.length === 1 && !PARTICLE.test(token.slice(n)))) break;
      counts.set(lemma, (counts.get(lemma) ?? 0) + 1);
      break;
    }
  }
}

// Words from the beginner course come first and keep the meaning taught there.
const course = new Map();
const lessons = join(root, 'src/data/korean');
for (const file of readdirSync(lessons).sort()) {
  for (const [, ko, en] of readFileSync(join(lessons, file), 'utf8').matchAll(/\bw\('([^']+)', '[^']+', '([^']+)'/g)) course.set(ko, en);
}

const index = {};
for (const [b, band] of BANDS.entries()) {
  const sorted = [...words]
    .filter(([, w]) => w.band === b)
    .sort(([x], [y]) => Number(course.has(y)) - Number(course.has(x)) || (counts.get(y) ?? 0) - (counts.get(x) ?? 0));
  for (const [i, level] of band.levels.entries()) {
    const chosen = sorted.splice(0, band.sizes[i]);
    const list = chosen.map(([text, w]) => ({ id: `ko:${text}`, hanzi: text, pinyin: w.roman, english: course.get(text) ?? w.english.join('; '), hsk: level }));
    index[level] = chosen.map(([text]) => text).join(' ');
    writeFileSync(join(root, `public/vocab/topik${level}.json`), JSON.stringify(list) + '\n');
    console.log(`TOPIK ${level}: ${list.length} words, ${Math.ceil(list.length / LESSON_WORDS)} lessons`);
  }
}
writeFileSync(join(root, 'src/data/topik.json'), JSON.stringify(index) + '\n');
console.log(`Course words not in any level: ${[...course.keys()].filter((ko) => !words.has(ko)).join(' ')}`);
