import { describe, expect, it } from 'vitest';
import { ALL_HANGUL_ITEMS, getHangulUnit, HANGUL_UNITS, unitOfItem } from '../lib/hangul';
import {
  buildQuestion,
  buildReviewQuiz,
  buildSpellQuestion,
  buildUnitQuiz,
  canListen,
  isLetter,
  OPTION_COUNT,
  SPELL_PER_UNIT,
  soundKey,
  spellWordOf,
} from '../lib/hangulQuiz';
import { JAMO } from '../lib/jamo';
import { forLanguage, languageOfId, languageOfPath } from '../lib/language';

/** Small seeded generator so shuffles are repeatable. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('language ids', () => {
  it('keeps Chinese ids plain and prefixes Korean ones', () => {
    expect(languageOfId('你好')).toBe('zh');
    expect(languageOfId('hsk1-1')).toBe('zh');
    expect(languageOfId('ko:ㅏ')).toBe('ko');
  });

  it('filters a record by language', () => {
    const record = { 你: 1, 'ko:ㅏ': 2, 'ko:가': 3 };
    expect(Object.keys(forLanguage(record, 'zh'))).toEqual(['你']);
    expect(Object.keys(forLanguage(record, 'ko'))).toEqual(['ko:ㅏ', 'ko:가']);
  });

  it('reads the language from the path', () => {
    expect(languageOfPath('/zh/lessons/hsk1-1')).toBe('zh');
    expect(languageOfPath('/ko')).toBe('ko');
    expect(languageOfPath('/settings')).toBeNull();
    expect(languageOfPath('/')).toBeNull();
  });
});

describe('Hangul course data', () => {
  it('has unique Korean-prefixed ids', () => {
    const ids = HANGUL_UNITS.flatMap((u) => u.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => languageOfId(id) === 'ko')).toBe(true);
    expect(HANGUL_UNITS.every((u) => languageOfId(u.id) === 'ko')).toBe(true);
  });

  it('gives every item a reading, a sound and something to say', () => {
    for (const item of ALL_HANGUL_ITEMS) {
      expect(item.roman.trim(), item.text).not.toBe('');
      expect(item.sound.trim(), item.text).not.toBe('');
      expect(item.say.trim(), item.text).not.toBe('');
    }
  });

  it('teaches all 40 letters, each once, in Mirinae-style order', () => {
    const letters = ALL_HANGUL_ITEMS.filter(isLetter);
    expect(letters).toHaveLength(40);
    expect(HANGUL_UNITS.map((u) => u.slug)).toEqual([
      'basic-vowels',
      'y-vowels',
      'first-consonants',
      'more-consonants',
      'aspirated-consonants',
      'vowels-with-i',
      'combined-vowels',
      'tense-consonants',
      'syllable-blocks',
      'final-consonants',
      'double-batchim',
      'linking',
      'first-words',
    ]);
  });

  it('teaches a letter only after the letter it is built from', () => {
    const order = ALL_HANGUL_ITEMS.filter(isLetter).map((i) => i.text);
    for (const [text, shape] of Object.entries(JAMO)) {
      for (const base of [shape.from, shape.with].filter(Boolean) as string[]) {
        expect(order.indexOf(base), `${base} before ${text}`).toBeLessThan(order.indexOf(text));
      }
    }
  });

  it('keeps the review card ids of the first version of the course', () => {
    const ids = new Set(ALL_HANGUL_ITEMS.map((i) => i.id));
    for (const id of ['ko:ㅏ', 'ko:ㄱ', 'ko:가', 'ko:ㅘ', 'ko:ㄲ', 'ko:밥', 'ko:음악', 'ko:한국']) expect(ids.has(id), id).toBe(true);
  });

  it('gives each unit enough items for four distinct options', () => {
    for (const unit of HANGUL_UNITS) expect(unit.items.length, unit.slug).toBeGreaterThanOrEqual(OPTION_COUNT);
  });

  it('finds the unit of an item', () => {
    expect(unitOfItem('ko:ㅏ')?.slug).toBe('basic-vowels');
    expect(unitOfItem('ko:ㅑ')?.slug).toBe('y-vowels');
  });

  it('still opens units by their old slugs', () => {
    expect(getHangulUnit('vowels')?.slug).toBe('basic-vowels');
    expect(getHangulUnit('consonants')?.slug).toBe('first-consonants');
  });
});

describe('Hangul quiz', () => {
  it('offers four distinct options including the answer', () => {
    const random = seeded(1);
    for (const item of ALL_HANGUL_ITEMS) {
      for (const kind of ['read', 'listen'] as const) {
        const q = buildQuestion(item, kind, random);
        expect(q.options).toHaveLength(OPTION_COUNT);
        expect(new Set(q.options).size).toBe(OPTION_COUNT);
        expect(q.options).toContain(q.answer);
        expect(q.answer).toBe(kind === 'read' ? item.roman : item.text);
      }
    }
  });

  it('never offers two answers that sound the same in a listening question', () => {
    const random = seeded(2);
    for (const item of ALL_HANGUL_ITEMS) {
      const q = buildQuestion(item, 'listen', random);
      const sounds = q.options.map((text) => soundKey(ALL_HANGUL_ITEMS.find((i) => i.text === text)!));
      expect(new Set(sounds).size, item.text).toBe(sounds.length);
    }
  });

  it('asks every item of a unit as a reading question, plus a few words to build', () => {
    const unit = getHangulUnit('first-consonants')!;
    const quiz = buildUnitQuiz(unit, { listen: false, random: seeded(3) });
    const read = quiz.filter((q) => q.kind === 'read');
    expect(new Set(read.map((q) => q.item.id))).toEqual(new Set(unit.items.map((i) => i.id)));
    expect(quiz.filter((q) => q.kind === 'spell')).toHaveLength(SPELL_PER_UNIT);
    expect(quiz.every((q) => q.kind !== 'listen')).toBe(true);
  });

  it('adds listening questions only when a voice exists, and never for silent ㅇ', () => {
    const unit = getHangulUnit('more-consonants')!;
    const quiz = buildUnitQuiz(unit, { listen: true, random: seeded(4) });
    const heard = quiz.filter((q) => q.kind === 'listen');
    expect(heard.length).toBe(Math.ceil(unit.items.length / 2));
    expect(heard.every((q) => canListen(q.item))).toBe(true);
  });

  it('builds one review question per known card id', () => {
    const quiz = buildReviewQuiz(['ko:ㅏ', 'ko:가', '你', 'ko:missing'], { listen: false, random: seeded(5) });
    expect(quiz.map((q) => q.item.id)).toEqual(['ko:ㅏ', 'ko:가']);
  });

  it('is repeatable with the same random source', () => {
    const unit = getHangulUnit('basic-vowels')!;
    const a = buildUnitQuiz(unit, { listen: true, random: seeded(9) });
    const b = buildUnitQuiz(unit, { listen: true, random: seeded(9) });
    expect(a.map((q) => [q.kind, q.item.id, q.options])).toEqual(b.map((q) => [q.kind, q.item.id, q.options]));
  });

  it('builds a word from its own syllables plus at least two that do not belong', () => {
    const random = seeded(6);
    let count = 0;
    for (const item of ALL_HANGUL_ITEMS) {
      const q = buildSpellQuestion(item, random);
      if (!q) continue;
      count++;
      const syllables = [...q.answer];
      expect(q.answer).toBe(spellWordOf(item)!.word);
      expect(q.options.length - syllables.length, item.text).toBeGreaterThanOrEqual(2);
      const rest = [...q.options];
      for (const s of syllables) rest.splice(rest.indexOf(s), 1);
      expect(rest.some((s) => syllables.includes(s)), item.text).toBe(false);
    }
    expect(count).toBeGreaterThan(30);
  });

  it('only spells words of two syllables or more', () => {
    expect(spellWordOf(ALL_HANGUL_ITEMS.find((i) => i.text === '밥')!)).toBeNull();
    expect(spellWordOf(ALL_HANGUL_ITEMS.find((i) => i.text === 'ㅠ')!)?.word).toBe('우유');
  });
});

describe('letter drawings', () => {
  it('draws all 40 letters', () => {
    for (const item of ALL_HANGUL_ITEMS.filter(isLetter)) expect(JAMO[item.text], item.text).toBeDefined();
  });

  it('redraws the base letter stroke for stroke, plus the new strokes', () => {
    for (const [text, shape] of Object.entries(JAMO)) {
      if (!shape.from || shape.how === 'pair') continue;
      const base = JAMO[shape.from];
      const added = shape.added ?? [];
      expect(added.length, text).toBeGreaterThan(0);
      expect(added.every((i) => i >= 0 && i < shape.strokes.length), text).toBe(true);
      const kept = shape.strokes.length - added.length;
      if (shape.how === 'combine') {
        // ㅘ = ㅗ + ㅏ: every stroke of both letters, and the second letter's strokes are the new ones.
        expect(kept, text).toBe(base.strokes.length);
        expect(added.length, text).toBe(JAMO[shape.with!].strokes.length);
      } else {
        // ㅑ = ㅏ + one stroke; ㄲ = ㄱ twice.
        expect(kept, text).toBe(base.strokes.length);
        if (shape.how === 'double') expect(added.length, text).toBe(base.strokes.length);
      }
    }
  });

  it('builds the y-vowels and aspirated consonants by adding a single stroke', () => {
    for (const [from, to] of [['ㅏ', 'ㅑ'], ['ㅓ', 'ㅕ'], ['ㅗ', 'ㅛ'], ['ㅜ', 'ㅠ'], ['ㄱ', 'ㅋ'], ['ㄷ', 'ㅌ'], ['ㅈ', 'ㅊ']]) {
      expect(JAMO[to].from).toBe(from);
      expect(JAMO[to].added).toHaveLength(1);
      expect(JAMO[to].strokes).toHaveLength(JAMO[from].strokes.length + 1);
    }
  });

  it('never links letters whose sounds are unrelated', () => {
    // ㅏ only looks like ㅣ plus a stroke, and ㄷ like ㄴ plus a stroke; their sounds have nothing in common.
    for (const text of ['ㅣ', 'ㅡ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅇ', 'ㅎ']) {
      expect(JAMO[text].from, text).toBeUndefined();
    }
  });

  it('draws every stroke inside the 100 × 100 grid', () => {
    for (const [text, shape] of Object.entries(JAMO)) {
      for (const d of shape.strokes) {
        const numbers = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
        expect(numbers.every((n) => n >= 0 && n <= 100), text).toBe(true);
      }
    }
  });
});
