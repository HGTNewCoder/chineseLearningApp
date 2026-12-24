import { splitRoman } from './koreanRoman';
import { KO_PREFIX } from './language';

/**
 * The Hangul reading course. Romanization follows the Revised Romanization of Korean, which
 * spells how a word is pronounced (so 한국어 is "han gu geo", one group per block). Each item carries `say`, the text
 * handed to speech synthesis: a lone letter is voiced inside a syllable (ㅏ as 아, ㄱ as 가)
 * because most voices read a bare letter by its name.
 */
export interface HangulItem {
  /** Stable id, also the review card id. */
  id: string;
  text: string;
  roman: string;
  /** How it sounds, in plain English. */
  sound: string;
  say: string;
  /** What a word means, for syllable and word units. */
  meaning?: string;
  example?: { word: string; roman: string; meaning: string };
}

export interface HangulUnit {
  /** Lesson id in the shared progress state. */
  id: string;
  slug: string;
  title: string;
  summary: string;
  /** A short explanation shown before the first item. */
  intro: string[];
  glyph: string;
  items: HangulItem[];
}

const item = (
  text: string,
  roman: string,
  sound: string,
  say: string,
  example?: [string, string, string],
  meaning?: string,
): HangulItem => ({
  id: `${KO_PREFIX}${text}`,
  text,
  roman: splitRoman(text, roman),
  sound,
  say,
  meaning,
  example: example && { word: example[0], roman: splitRoman(example[0], example[1]), meaning: example[2] },
});

const unit = (slug: string, title: string, summary: string, glyph: string, intro: string[], items: HangulItem[]): HangulUnit => ({
  id: `${KO_PREFIX}${slug}`,
  slug,
  title,
  summary,
  glyph,
  intro,
  items,
});

export const HANGUL_UNITS: HangulUnit[] = [
  unit(
    'basic-vowels',
    'Basic vowels',
    'ㅣ ㅡ ㅏ ㅓ ㅗ ㅜ',
    'ㅏ',
    [
      'Hangul is an alphabet: letters stack into square blocks, one block per syllable. You will learn the letters a few at a time.',
      'Vowels are long lines with a short stroke. Watch which way the short stroke points: right is ㅏ (a), left is ㅓ (eo), up is ㅗ (o), down is ㅜ (u).',
      'A vowel is never written alone. It sits after ㅇ, which is silent at the start of a syllable, so ㅏ is written 아.',
    ],
    [
      item('ㅣ', 'i', 'Like the "ee" in "see".', '이', ['이', 'i', 'two; tooth']),
      item('ㅡ', 'eu', 'Say "oo" with your lips spread flat, not rounded.', '으'),
      item('ㅏ', 'a', 'Like the "a" in "father".', '아', ['아이', 'ai', 'child']),
      item('ㅓ', 'eo', 'An open "uh", close to the "u" in "up".', '어', ['어이', 'eoi', 'hey!']),
      item('ㅗ', 'o', 'Like the "o" in "go", with rounded lips and no glide.', '오', ['오이', 'oi', 'cucumber']),
      item('ㅜ', 'u', 'Like the "oo" in "moon".', '우', ['우아', 'ua', 'elegance']),
    ],
  ),
  unit(
    'y-vowels',
    'Y-vowels',
    'ㅑ ㅕ ㅛ ㅠ',
    'ㅑ',
    [
      'Add one more short stroke to ㅏ ㅓ ㅗ ㅜ and a "y" sound comes in front.',
      'ㅏ becomes ㅑ (a → ya), ㅓ becomes ㅕ (eo → yeo), ㅗ becomes ㅛ (o → yo) and ㅜ becomes ㅠ (u → yu).',
    ],
    [
      item('ㅑ', 'ya', 'Like "ya" in "yard".', '야', ['야유', 'yayu', 'jeering']),
      item('ㅕ', 'yeo', 'ㅓ with a "y" in front: "yuh".', '여', ['여우', 'yeou', 'fox']),
      item('ㅛ', 'yo', 'Like "yo" in "yoga".', '요', ['요요', 'yoyo', 'yo-yo']),
      item('ㅠ', 'yu', 'Like the word "you".', '유', ['우유', 'uyu', 'milk']),
    ],
  ),
  unit(
    'first-consonants',
    'First consonants',
    'ㄱ ㄴ ㄷ ㄹ ㅁ',
    'ㄱ',
    [
      'Consonant shapes sketch the mouth. ㄱ is the back of the tongue touching the roof of the mouth, ㄴ is the tip of the tongue behind the teeth, ㅁ is closed lips.',
      'You will hear each consonant with ㅏ after it, as in 가 or 나.',
    ],
    [
      item('ㄱ', 'g / k', 'Between "g" and "k". Written g before a vowel, k at the end of a syllable.', '가', ['고기', 'gogi', 'meat']),
      item('ㄴ', 'n', 'Like the "n" in "no".', '나', ['나이', 'nai', 'age']),
      item('ㄷ', 'd / t', 'Between "d" and "t". Written d before a vowel, t at the end.', '다', ['도구', 'dogu', 'tool']),
      item('ㄹ', 'r / l', 'A light tap between vowels, like the "tt" in American "butter". At the end it sounds like "l".', '라', ['나라', 'nara', 'country']),
      item('ㅁ', 'm', 'Like the "m" in "mom".', '마', ['머리', 'meori', 'head']),
    ],
  ),
  unit(
    'more-consonants',
    'More consonants',
    'ㅂ ㅅ ㅈ ㅇ ㅎ',
    'ㅅ',
    [
      'Five more consonants. Learn these well: the next unit builds new letters from ㅂ and ㅈ.',
      'ㅇ is special: silent at the start of a syllable, "ng" at the end.',
    ],
    [
      item('ㅂ', 'b / p', 'Between "b" and "p". Written b before a vowel, p at the end.', '바', ['바다', 'bada', 'sea']),
      item('ㅅ', 's', 'Like the "s" in "sun". Before ㅣ it sounds like "sh".', '사', ['사자', 'saja', 'lion']),
      item('ㅈ', 'j', 'Like the "j" in "jam", softer.', '자', ['자두', 'jadu', 'plum']),
      item('ㅇ', 'silent / ng', 'Silent at the start of a syllable. At the end it is "ng" as in "sing".', '아', ['아기', 'agi', 'baby']),
      item('ㅎ', 'h', 'Like the "h" in "hat".', '하', ['하나', 'hana', 'one']),
    ],
  ),
  unit(
    'aspirated-consonants',
    'Aspirated consonants',
    'ㅋ ㅌ ㅍ ㅊ',
    'ㅋ',
    [
      'One more stroke adds a puff of air, and the sound stays in the same family: ㄱ (g) becomes ㅋ (k), ㄷ (d) becomes ㅌ (t), ㅈ (j) becomes ㅊ (ch). ㅍ (p) is the puffed partner of ㅂ (b).',
      'Hold your hand in front of your mouth: you should feel the air on ㅋ ㅌ ㅍ ㅊ, much less on ㄱ ㄷ ㅂ ㅈ.',
    ],
    [
      item('ㅋ', 'k', 'A strong "k" with a puff of air.', '카', ['코', 'ko', 'nose']),
      item('ㅌ', 't', 'A strong "t" with a puff of air.', '타', ['타조', 'tajo', 'ostrich']),
      item('ㅍ', 'p', 'A strong "p" with a puff of air.', '파', ['포도', 'podo', 'grapes']),
      item('ㅊ', 'ch', 'Like the "ch" in "church", with a puff of air.', '차', ['치마', 'chima', 'skirt']),
    ],
  ),
  unit(
    'vowels-with-i',
    'Vowels with ㅣ',
    'ㅐ ㅔ ㅚ ㅟ ㅢ',
    'ㅐ',
    [
      'Put ㅣ after a vowel you know and you get a new one: ㅏ + ㅣ = ㅐ, ㅓ + ㅣ = ㅔ, ㅗ + ㅣ = ㅚ, ㅜ + ㅣ = ㅟ, ㅡ + ㅣ = ㅢ.',
      'Today most speakers say ㅐ and ㅔ the same way. Spelling still tells them apart.',
    ],
    [
      item('ㅐ', 'ae', 'Like the "e" in "bed", mouth a little more open.', '애', ['개미', 'gaemi', 'ant']),
      item('ㅔ', 'e', 'Like the "e" in "bed".', '에', ['세수', 'sesu', 'washing your face']),
      item('ㅚ', 'oe', 'Today usually like "we" in "wet".', '외', ['회사', 'hoesa', 'company']),
      item('ㅟ', 'wi', 'Like "wee".', '위', ['가위', 'gawi', 'scissors']),
      item('ㅢ', 'ui', 'ㅡ gliding into ㅣ. Inside a word it often sounds like "i".', '의', ['의사', 'uisa', 'doctor']),
    ],
  ),
  unit(
    'combined-vowels',
    'Combined vowels',
    'ㅒ ㅖ ㅘ ㅙ ㅝ ㅞ',
    'ㅘ',
    [
      'The last vowels join two you know, said quickly as one sound: ㅗ + ㅏ = ㅘ (wa), ㅜ + ㅓ = ㅝ (wo).',
      'ㅒ and ㅖ add ㅣ to the y-vowels ㅑ and ㅕ. ㅙ, ㅚ and ㅞ sound almost the same today.',
    ],
    [
      item('ㅒ', 'yae', 'Like "ye" in "yes".', '얘', ['얘기', 'yaegi', 'talk; story']),
      item('ㅖ', 'ye', 'Like "ye" in "yes".', '예', ['시계', 'sigye', 'clock']),
      item('ㅘ', 'wa', 'Like "wa" in "wander".', '와', ['과자', 'gwaja', 'snack']),
      item('ㅙ', 'wae', 'Like "we" in "wet".', '왜', ['돼지', 'dwaeji', 'pig']),
      item('ㅝ', 'wo', 'Like "wo" in "won".', '워', ['샤워', 'syawo', 'shower']),
      item('ㅞ', 'we', 'Like "we" in "wet".', '웨', ['웨이터', 'weiteo', 'waiter']),
    ],
  ),
  unit(
    'tense-consonants',
    'Tense consonants',
    'ㄲ ㄸ ㅃ ㅆ ㅉ',
    'ㄲ',
    [
      'Writing a consonant twice makes it tense: said with a tight throat and no puff of air.',
      'Compare ㄱ (relaxed), ㅋ (puff of air) and ㄲ (tight, no air), like the "k" in "skin".',
    ],
    [
      item('ㄲ', 'kk', 'A tight "k" with no puff of air, like the "k" in "skin".', '까', ['꼬리', 'kkori', 'tail']),
      item('ㄸ', 'tt', 'A tight "t", like the "t" in "stop".', '따', ['허리띠', 'heoritti', 'belt']),
      item('ㅃ', 'pp', 'A tight "p", like the "p" in "spy".', '빠', ['아빠', 'appa', 'dad']),
      item('ㅆ', 'ss', 'A sharp, tense "s".', '싸', ['쓰다', 'sseuda', 'to write']),
      item('ㅉ', 'jj', 'A tight "j" with no breath.', '짜', ['짜다', 'jjada', 'salty']),
    ],
  ),
  unit(
    'syllable-blocks',
    'Syllable blocks',
    'How letters stack',
    '가',
    [
      'Every block starts with a consonant. Tall vowels (ㅏ ㅓ ㅣ) go to its right: 가. Flat vowels (ㅗ ㅜ ㅡ) go underneath: 고.',
      'Read a block from the top left, as you would read a word: ㄴ + ㅏ = 나. When there is no consonant sound, ㅇ holds the place: 우.',
    ],
    [
      item('가', 'ga', 'ㄱ + ㅏ: a tall vowel sits on the right.', '가'),
      item('나', 'na', 'ㄴ + ㅏ.', '나'),
      item('고', 'go', 'ㄱ + ㅗ: a flat vowel sits underneath.', '고'),
      item('무', 'mu', 'ㅁ + ㅜ.', '무'),
      item('서', 'seo', 'ㅅ + ㅓ.', '서'),
      item('리', 'ri', 'ㄹ + ㅣ.', '리'),
      item('호', 'ho', 'ㅎ + ㅗ.', '호'),
      item('우', 'u', 'Silent ㅇ + ㅜ, so it reads just "u".', '우'),
      item('그', 'geu', 'ㄱ + ㅡ.', '그'),
      item('바', 'ba', 'ㅂ + ㅏ.', '바'),
    ],
  ),
  unit(
    'final-consonants',
    'Final consonants',
    'Batchim, 7 sounds',
    '밥',
    [
      'A block can have a third floor: a consonant at the bottom, called batchim (받침). 바 + ㅂ = 밥.',
      'At the end of a syllable there are only 7 sounds: k, n, t, l, m, p and ng. Many letters share one: ㅅ, ㅈ, ㅊ, ㅌ and ㅎ all end as a "t" you don\'t release.',
    ],
    [
      item('각', 'gak', 'ㄱ at the end is a short "k" you don\'t release.', '각', undefined, 'angle'),
      item('산', 'san', 'ㄴ at the end is "n".', '산', undefined, 'mountain'),
      item('낫', 'nat', 'ㅅ at the end sounds like "t".', '낫', undefined, 'sickle'),
      item('말', 'mal', 'ㄹ at the end is "l".', '말', undefined, 'horse; words'),
      item('밤', 'bam', 'ㅁ at the end is "m".', '밤', undefined, 'night; chestnut'),
      item('밥', 'bap', 'ㅂ at the end is a short "p".', '밥', undefined, 'cooked rice; a meal'),
      item('강', 'gang', 'ㅇ at the end is "ng".', '강', undefined, 'river'),
      item('부엌', 'bueok', 'ㅋ at the end sounds like "k".', '부엌', undefined, 'kitchen'),
      item('꽃', 'kkot', 'ㅊ at the end sounds like "t".', '꽃', undefined, 'flower'),
      item('앞', 'ap', 'ㅍ at the end sounds like "p".', '앞', undefined, 'front'),
    ],
  ),
  unit(
    'double-batchim',
    'Double batchim',
    'Two letters at the bottom',
    '닭',
    [
      'Some blocks end in two consonants, like 닭. On its own, only one of the two is pronounced.',
      'Usually it is the first one (값 is "gap"), but with ㄺ and ㄻ the second one wins (닭 is "dak", 삶 is "sam"). The silent one comes back when a vowel follows.',
    ],
    [
      item('닭', 'dak', 'ㄺ: only ㄱ is heard.', '닭', undefined, 'chicken'),
      item('값', 'gap', 'ㅄ: only ㅂ is heard.', '값', undefined, 'price'),
      item('삶', 'sam', 'ㄻ: only ㅁ is heard.', '삶', undefined, 'life'),
      item('여덟', 'yeodeol', 'ㄼ: here only ㄹ is heard.', '여덟', undefined, 'eight'),
      item('앉다', 'anda', 'ㄵ: only ㄴ is heard.', '앉다', undefined, 'to sit'),
      item('많다', 'manta', 'ㄶ: ㄴ is heard, and ㅎ makes the next ㄷ a "t".', '많다', undefined, 'to be many'),
      item('읽다', 'ikda', 'ㄺ: only ㄱ is heard.', '읽다', undefined, 'to read'),
      item('없다', 'eopda', 'ㅄ: only ㅂ is heard.', '없다', undefined, 'to not exist'),
    ],
  ),
  unit(
    'linking',
    'Linking sounds',
    'How syllables join',
    '음악',
    [
      'When a syllable ends in a consonant and the next one starts with silent ㅇ, the consonant moves over. This is called linking (연음).',
      '음악 is read 으막: "eumak". Romanization follows the sound, so it is written the way you say it.',
    ],
    [
      item('음악', 'eumak', 'Read as 으막.', '음악', undefined, 'music'),
      item('한국어', 'hangugeo', 'Read as 한구거.', '한국어', undefined, 'Korean (language)'),
      item('옷이', 'osi', 'Read as 오시.', '옷이', undefined, 'clothes (as subject)'),
      item('책을', 'chaegeul', 'Read as 채글.', '책을', undefined, 'a book (as object)'),
      item('일요일', 'iryoil', 'Read as 이료일. ㄹ between vowels becomes a light "r".', '일요일', undefined, 'Sunday'),
      item('단어', 'daneo', 'Read as 다너.', '단어', undefined, 'word'),
      item('발음', 'bareum', 'Read as 바름.', '발음', undefined, 'pronunciation'),
      item('목요일', 'mogyoil', 'Read as 모교일.', '목요일', undefined, 'Thursday'),
    ],
  ),
  unit(
    'first-words',
    'First words',
    'Read real words',
    '한국',
    ['Put it all together. Read each word, then check its meaning.'],
    [
      item('한국', 'hanguk', 'Two blocks: 한 + 국.', '한국', undefined, 'Korea'),
      item('사람', 'saram', '사 + 람.', '사람', undefined, 'person'),
      item('학교', 'hakgyo', '학 + 교.', '학교', undefined, 'school'),
      item('친구', 'chingu', '친 + 구.', '친구', undefined, 'friend'),
      item('물', 'mul', 'One block: ㅁ + ㅜ + ㄹ.', '물', undefined, 'water'),
      item('김치', 'gimchi', '김 + 치.', '김치', undefined, 'kimchi'),
      item('커피', 'keopi', '커 + 피.', '커피', undefined, 'coffee'),
      item('사랑', 'sarang', '사 + 랑.', '사랑', undefined, 'love'),
      item('안녕하세요', 'annyeonghaseyo', 'A greeting for most situations.', '안녕하세요', undefined, 'hello'),
      item('감사합니다', 'gamsahamnida', 'ㅂ before ㄴ is said like ㅁ: "-ham-ni-da".', '감사합니다', undefined, 'thank you'),
    ],
  ),
];

const ITEMS = new Map(HANGUL_UNITS.flatMap((u) => u.items.map((i) => [i.id, i] as const)));
const UNIT_OF_ITEM = new Map(HANGUL_UNITS.flatMap((u) => u.items.map((i) => [i.id, u] as const)));

export const getHangulItem = (id: string) => ITEMS.get(id);
/** Slugs from the first, eight-unit version of the course, so old links still open a unit. */
const OLD_SLUGS: Record<string, string> = {
  vowels: 'basic-vowels',
  consonants: 'first-consonants',
  syllables: 'syllable-blocks',
  'compound-vowels': 'vowels-with-i',
};
export const getHangulUnit = (slug: string) => HANGUL_UNITS.find((u) => u.slug === (OLD_SLUGS[slug] ?? slug));
export const unitOfItem = (id: string) => UNIT_OF_ITEM.get(id);
export const ALL_HANGUL_ITEMS = [...ITEMS.values()];
