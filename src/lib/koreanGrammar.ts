/**
 * A small Korean grammar engine for the beginner course: it attaches particles to nouns and
 * conjugates verbs and adjectives into the endings taught in Part 1. It covers the common
 * irregular groups (ㅂ, ㄷ, 르, 으, ㅅ, ㅎ and ㄹ stems) so exercises and their wrong answers
 * can be generated instead of typed by hand.
 */

const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const MEDIALS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const FINALS = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const FIRST = 0xac00;
const LAST = 0xd7a3;

export interface Syllable {
  initial: string;
  medial: string;
  final: string;
}

/** Splits a Hangul syllable block into its letters, or returns null for anything else. */
export function split(ch: string): Syllable | null {
  const code = ch.codePointAt(0) ?? 0;
  if (ch.length !== 1 || code < FIRST || code > LAST) return null;
  const n = code - FIRST;
  return { initial: INITIALS[Math.floor(n / 588)], medial: MEDIALS[Math.floor((n % 588) / 28)], final: FINALS[n % 28] };
}

export function join({ initial, medial, final }: Syllable): string {
  const i = INITIALS.indexOf(initial);
  const m = MEDIALS.indexOf(medial);
  const f = FINALS.indexOf(final);
  if (i < 0 || m < 0 || f < 0) throw new Error(`Not a syllable: ${initial}${medial}${final}`);
  return String.fromCodePoint(FIRST + i * 588 + m * 28 + f);
}

/** The last Hangul syllable of a word, skipping trailing spaces and punctuation. */
function lastSyllable(word: string): Syllable | null {
  for (const ch of [...word].reverse()) {
    const s = split(ch);
    if (s) return s;
  }
  return null;
}

/** Whether a word ends in a consonant (받침). Words that don't end in Hangul count as vowel endings. */
export const hasBatchim = (word: string) => (lastSyllable(word)?.final ?? '') !== '';

const replaceLast = (word: string, change: (s: Syllable) => Syllable) => {
  const chars = [...word];
  const s = split(chars[chars.length - 1]);
  if (!s) throw new Error(`Does not end in Hangul: ${word}`);
  chars[chars.length - 1] = join(change(s));
  return chars.join('');
};
const withFinal = (word: string, final: string) => replaceLast(word, (s) => ({ ...s, final }));
const withMedial = (word: string, medial: string) => replaceLast(word, (s) => ({ ...s, medial }));

// ── Particles ──

export type Particle = 'topic' | 'subject' | 'object' | 'and' | 'with' | 'by' | 'copula' | 'not';

/** Attaches a particle to a noun: 학생 + topic = 학생은, 친구 + subject = 친구가. */
export function attach(noun: string, particle: Particle): string {
  const last = lastSyllable(noun);
  const consonant = (last?.final ?? '') !== '';
  switch (particle) {
    case 'topic':
      return noun + (consonant ? '은' : '는');
    case 'subject':
      return noun + (consonant ? '이' : '가');
    case 'object':
      return noun + (consonant ? '을' : '를');
    case 'and':
      return noun + (consonant ? '과' : '와');
    case 'with':
      return noun + (consonant ? '이랑' : '랑');
    case 'by':
      // ㄹ behaves like a vowel here: 연필로, 지하철로.
      return noun + (consonant && last?.final !== 'ㄹ' ? '으로' : '로');
    case 'copula':
      return noun + (consonant ? '이에요' : '예요');
    case 'not':
      return `${noun}${consonant ? '이' : '가'} 아니에요`;
  }
}

/** Both spellings of a particle, the right one first: 밥 + object → ['을', '를']. */
export function particlePair(noun: string, particle: Exclude<Particle, 'not'>): [string, string] {
  const PAIRS: Record<Exclude<Particle, 'not'>, [string, string]> = {
    topic: ['은', '는'],
    subject: ['이', '가'],
    object: ['을', '를'],
    and: ['과', '와'],
    with: ['이랑', '랑'],
    by: ['으로', '로'],
    copula: ['이에요', '예요'],
  };
  const right = attach(noun, particle).slice(noun.length);
  const [a, b] = PAIRS[particle];
  return right === a ? [a, b] : [b, a];
}

// ── Verbs and adjectives ──

/** ㅂ stems that turn ㅂ into 우 (덥다 → 더워요). 입다, 잡다 and 좁다 are regular. */
const B_IRREGULAR = new Set(['덥', '춥', '맵', '쉽', '어렵', '가깝', '무겁', '가볍', '귀엽', '반갑', '고맙', '즐겁', '더럽', '아름답', '눕', '굽', '돕', '곱', '싱겁', '부럽', '시끄럽', '뜨겁', '차갑', '두껍', '밉']);
/** ㄷ stems that turn ㄷ into ㄹ before a vowel (듣다 → 들어요). 받다 and 닫다 are regular. */
const D_IRREGULAR = new Set(['듣', '걷', '묻', '싣', '깨닫']);
/** ㅅ stems that drop ㅅ before a vowel (짓다 → 지어요). 웃다 and 씻다 are regular. */
const S_IRREGULAR = new Set(['짓', '낫', '붓', '젓']);
/** ㅎ stems that drop ㅎ (그렇다 → 그래요). 좋다, 놓다 and 넣다 are regular. */
const H_IRREGULAR = new Set(['그렇', '이렇', '저렇', '어떻', '빨갛', '노랗', '파랗', '하얗', '까맣']);
/** 르 stems that only drop ㅡ, like other 으 stems (들르다 → 들러요). */
const REU_REGULAR = new Set(['따르', '치르', '들르']);
/** Verbs with a separate honorific for -(으)세요. */
const HONORIFIC: Record<string, string> = { 먹: '드', 자: '주무' };

const BRIGHT = new Set(['ㅏ', 'ㅗ', 'ㅑ']);

export const stemOf = (verb: string) => {
  if (!verb.endsWith('다') || verb.length < 2) throw new Error(`Not a dictionary form: ${verb}`);
  return verb.slice(0, -1);
};

/** The stem plus -아/어 (the "infinitive"): 가 → 가, 먹 → 먹어, 하 → 해, 마시 → 마셔. Every 아/어 ending starts here. */
export function infinitive(verb: string): string {
  const stem = stemOf(verb);
  if (stem.endsWith('하')) return stem.slice(0, -1) + '해';
  if (stem === '아니') return '아니어';
  const last = lastSyllable(stem)!;
  const ending = (medial: string) => (BRIGHT.has(medial) ? '아' : '어');

  if (H_IRREGULAR.has(stem)) return withMedial(withFinal(stem, ''), last.medial === 'ㅑ' ? 'ㅒ' : 'ㅐ');
  if (B_IRREGULAR.has(stem)) return withFinal(stem, '') + (stem === '돕' || stem === '곱' ? '와' : '워');
  if (D_IRREGULAR.has(stem)) return withFinal(stem, 'ㄹ') + ending(last.medial);
  if (S_IRREGULAR.has(stem)) return withFinal(stem, '') + ending(last.medial);

  const chars = [...stem];
  if (stem.endsWith('르') && chars.length > 1 && !REU_REGULAR.has(stem)) {
    // 모르 → 몰라: the syllable before 르 takes ㄹ, and 르 becomes 라 or 러.
    const before = chars.slice(0, -1).join('');
    const prev = lastSyllable(before)!;
    return withFinal(before, 'ㄹ') + (BRIGHT.has(prev.medial) ? '라' : '러');
  }
  if (last.medial === 'ㅡ' && last.final === '') {
    // 으 drops out: 바쁘 → 바빠, 크 → 커. The vowel before it decides 아 or 어.
    const prev = chars.length > 1 ? lastSyllable(chars.slice(0, -1).join('')) : null;
    return withMedial(stem, prev && BRIGHT.has(prev.medial) ? 'ㅏ' : 'ㅓ');
  }
  if (last.final !== '') return stem + ending(last.medial);

  switch (last.medial) {
    case 'ㅗ':
      return withMedial(stem, 'ㅘ');
    case 'ㅜ':
      return withMedial(stem, 'ㅝ');
    case 'ㅣ':
      return withMedial(stem, 'ㅕ');
    case 'ㅚ':
      return withMedial(stem, 'ㅙ');
    case 'ㅟ':
    case 'ㅢ':
      return stem + '어';
    default:
      // ㅏ, ㅓ, ㅐ, ㅔ, ㅕ absorb the ending: 가 + 아 = 가, 서 + 어 = 서, 지내 + 어 = 지내.
      return stem;
  }
}

type EuStem = { base: string; kind: 'vowel' | 'consonant' | 'l' };

/** The stem before an ending that starts with (으): ㄹ stems and irregulars change here. */
function euStem(verb: string): EuStem {
  const stem = stemOf(verb);
  if (stem.endsWith('하')) return { base: stem, kind: 'vowel' };
  const last = lastSyllable(stem)!;
  if (H_IRREGULAR.has(stem)) return { base: withFinal(stem, ''), kind: 'vowel' };
  if (B_IRREGULAR.has(stem)) return { base: withFinal(stem, '') + '우', kind: 'vowel' };
  if (D_IRREGULAR.has(stem)) return { base: withFinal(stem, 'ㄹ'), kind: 'consonant' };
  if (S_IRREGULAR.has(stem)) return { base: withFinal(stem, ''), kind: 'consonant' };
  if (last.final === 'ㄹ') return { base: stem, kind: 'l' };
  return { base: stem, kind: last.final === '' ? 'vowel' : 'consonant' };
}

/** Adds an ending that starts with -(으)ㄹ: 가 → 갈, 먹 → 먹을, 만들 → 만들. */
function withL(verb: string, rest: string): string {
  const { base, kind } = euStem(verb);
  if (kind === 'vowel') return withFinal(base, 'ㄹ') + rest;
  if (kind === 'consonant') return base + '을' + rest;
  return base + rest;
}

export type Ending =
  | 'polite'
  | 'past'
  | 'formal'
  | 'formalQuestion'
  | 'want'
  | 'request'
  | 'suggest'
  | 'future'
  | 'can'
  | 'cannot'
  | 'not'
  | 'and'
  | 'but';

/** Plain-English names for the endings, used in exercise prompts. */
export const ENDING_NAMES: Record<Ending, string> = {
  polite: 'present, polite (-아/어요)',
  past: 'past (-았/었어요)',
  formal: 'formal (-ㅂ/습니다)',
  formalQuestion: 'formal question (-ㅂ/습니까?)',
  want: 'want to (-고 싶어요)',
  request: 'please do (-(으)세요)',
  suggest: 'shall we? (-(으)ㄹ까요?)',
  future: 'will (-(으)ㄹ 거예요)',
  can: 'can (-(으)ㄹ 수 있어요)',
  cannot: 'cannot (-(으)ㄹ 수 없어요)',
  not: 'does not (-지 않아요)',
  and: 'and (-고)',
  but: 'but (-지만)',
};

/** Conjugates a dictionary form (먹다) into one of the endings taught in Part 1. */
export function conjugate(verb: string, ending: Ending): string {
  const stem = stemOf(verb);
  switch (ending) {
    case 'polite':
      return stem === '아니' ? '아니에요' : infinitive(verb) + '요';
    case 'past':
      return withFinal(infinitive(verb), 'ㅆ') + '어요';
    case 'formal':
    case 'formalQuestion': {
      const tail = ending === 'formal' ? '니다' : '니까?';
      const last = lastSyllable(stem)!;
      if (last.final === 'ㄹ') return withFinal(stem, 'ㅂ') + tail;
      if (last.final === '') return withFinal(stem, 'ㅂ') + tail;
      return stem + '습' + tail;
    }
    case 'want':
      return stem + '고 싶어요';
    case 'request': {
      const honorific = HONORIFIC[stem];
      if (honorific) return honorific + '세요';
      const { base, kind } = euStem(verb);
      if (kind === 'l') return withFinal(base, '') + '세요';
      return base + (kind === 'consonant' ? '으세요' : '세요');
    }
    case 'suggest':
      return withL(verb, '까요?');
    case 'future':
      return withL(verb, ' 거예요');
    case 'can':
      return withL(verb, ' 수 있어요');
    case 'cannot':
      return withL(verb, ' 수 없어요');
    case 'not':
      return stem + '지 않아요';
    case 'and':
      return stem + '고';
    case 'but':
      return stem + '지만';
  }
}
