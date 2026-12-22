import { describe, expect, it } from 'vitest';
import { attach, conjugate, hasBatchim, infinitive, join, particlePair, split, type Ending } from '../lib/koreanGrammar';

describe('syllables', () => {
  it('splits and rebuilds a block', () => {
    expect(split('한')).toEqual({ initial: 'ㅎ', medial: 'ㅏ', final: 'ㄴ' });
    expect(join({ initial: 'ㄱ', medial: 'ㅘ', final: 'ㅆ' })).toBe('괐');
    expect(split('a')).toBeNull();
  });

  it('knows whether a word ends in a consonant', () => {
    expect(hasBatchim('학생')).toBe(true);
    expect(hasBatchim('의사')).toBe(false);
    expect(hasBatchim('물.')).toBe(true);
  });
});

describe('particles', () => {
  it.each([
    ['학생', 'topic', '학생은'],
    ['저', 'topic', '저는'],
    ['책', 'subject', '책이'],
    ['친구', 'subject', '친구가'],
    ['밥', 'object', '밥을'],
    ['커피', 'object', '커피를'],
    ['빵', 'and', '빵과'],
    ['우유', 'and', '우유와'],
    ['동생', 'with', '동생이랑'],
    ['버스', 'by', '버스로'],
    ['지하철', 'by', '지하철로'],
    ['손', 'by', '손으로'],
    ['선생님', 'copula', '선생님이에요'],
    ['의사', 'copula', '의사예요'],
    ['학생', 'not', '학생이 아니에요'],
    ['가수', 'not', '가수가 아니에요'],
  ] as const)('%s + %s = %s', (noun, particle, expected) => {
    expect(attach(noun, particle)).toBe(expected);
  });

  it('lists the right spelling of a particle first', () => {
    expect(particlePair('밥', 'object')).toEqual(['을', '를']);
    expect(particlePair('커피', 'object')).toEqual(['를', '을']);
  });
});

describe('conjugation', () => {
  const table: [string, Partial<Record<Ending, string>>][] = [
    ['가다', { polite: '가요', past: '갔어요', formal: '갑니다', request: '가세요', suggest: '갈까요?', future: '갈 거예요' }],
    ['먹다', { polite: '먹어요', past: '먹었어요', formal: '먹습니다', request: '드세요', suggest: '먹을까요?', future: '먹을 거예요' }],
    ['하다', { polite: '해요', past: '했어요', formal: '합니다', request: '하세요' }],
    ['공부하다', { polite: '공부해요', past: '공부했어요', want: '공부하고 싶어요', not: '공부하지 않아요' }],
    ['오다', { polite: '와요', past: '왔어요', request: '오세요' }],
    ['보다', { polite: '봐요', past: '봤어요', can: '볼 수 있어요' }],
    ['마시다', { polite: '마셔요', past: '마셨어요', formal: '마십니다' }],
    ['배우다', { polite: '배워요', past: '배웠어요' }],
    ['주다', { polite: '줘요' }],
    ['되다', { polite: '돼요', past: '됐어요' }],
    ['쉬다', { polite: '쉬어요', past: '쉬었어요' }],
    ['서다', { polite: '서요' }],
    ['지내다', { polite: '지내요', past: '지냈어요' }],
    ['기다리다', { polite: '기다려요', request: '기다리세요' }],
    ['앉다', { polite: '앉아요', request: '앉으세요' }],
    ['좋다', { polite: '좋아요', past: '좋았어요', but: '좋지만' }],
    ['읽다', { polite: '읽어요', formal: '읽습니다', and: '읽고' }],
    ['자다', { request: '주무세요', future: '잘 거예요' }],
    ['있다', { polite: '있어요', formalQuestion: '있습니까?' }],
    ['아니다', { polite: '아니에요', past: '아니었어요' }],
    // ㄹ stems drop ㄹ before ㄴ, ㅂ and ㅅ, and never take 으.
    ['살다', { polite: '살아요', formal: '삽니다', request: '사세요', future: '살 거예요' }],
    ['만들다', { polite: '만들어요', request: '만드세요', suggest: '만들까요?', formal: '만듭니다' }],
    ['알다', { formal: '압니다', can: '알 수 있어요' }],
    // ㅂ irregular
    ['덥다', { polite: '더워요', past: '더웠어요', formal: '덥습니다', future: '더울 거예요' }],
    ['맵다', { polite: '매워요', but: '맵지만' }],
    ['돕다', { polite: '도와요', request: '도우세요' }],
    ['입다', { polite: '입어요' }],
    // ㄷ irregular
    ['듣다', { polite: '들어요', past: '들었어요', request: '들으세요', future: '들을 거예요', formal: '듣습니다' }],
    ['걷다', { polite: '걸어요' }],
    ['받다', { polite: '받아요' }],
    // 르 irregular
    ['모르다', { polite: '몰라요', past: '몰랐어요' }],
    ['부르다', { polite: '불러요' }],
    ['빠르다', { polite: '빨라요' }],
    // 으 stems
    ['바쁘다', { polite: '바빠요', past: '바빴어요' }],
    ['크다', { polite: '커요' }],
    ['쓰다', { polite: '써요', past: '썼어요' }],
    ['예쁘다', { polite: '예뻐요' }],
    ['아프다', { polite: '아파요' }],
    // ㅅ and ㅎ irregular
    ['짓다', { polite: '지어요', request: '지으세요' }],
    ['웃다', { polite: '웃어요' }],
    ['어떻다', { polite: '어때요', suggest: '어떨까요?' }],
    ['그렇다', { polite: '그래요' }],
  ];

  for (const [verb, forms] of table) {
    for (const [ending, expected] of Object.entries(forms)) {
      it(`${verb} → ${expected}`, () => {
        expect(conjugate(verb, ending as Ending)).toBe(expected);
      });
    }
  }

  it('builds the -아/어 form every polite ending starts from', () => {
    expect(infinitive('하다')).toBe('해');
    expect(infinitive('먹다')).toBe('먹어');
  });

  it('rejects words that are not in dictionary form', () => {
    expect(() => conjugate('먹어요', 'past')).toThrow();
  });
});
