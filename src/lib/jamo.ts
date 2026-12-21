/**
 * Hand-drawn stroke paths for the 40 Hangul letters, on a 100 × 100 grid, in writing order.
 * These are teaching diagrams, not a font: shapes are simplified so that a letter built from
 * another one visibly contains it (ㅑ is drawn as ㅏ plus one short stroke).
 *
 * `from` is set only when the new letter keeps the sound of a letter already learned and the
 * extra stroke adds something you can hear: ㅏ → ㅑ adds a "y", ㄱ → ㅋ adds a puff of air,
 * ㄱ → ㄲ (written twice) makes it tense, ㅗ + ㅏ → ㅘ joins two sounds. Shapes that merely look
 * alike (ㅣ and ㅏ, ㄴ and ㄷ) are not linked, because their sounds are unrelated.
 * `added` lists which strokes are new; the others redraw `from`, one for one.
 */
export type BuildKind = 'stroke' | 'combine' | 'double' | 'pair';

export interface JamoShape {
  strokes: string[];
  from?: string;
  /** Indexes into `strokes` drawn in the accent color as the new part. */
  added?: number[];
  how?: BuildKind;
  /** For `combine`: the second letter that joins `from`. */
  with?: string;
  /** One sentence, shown under the drawing. */
  note?: string;
}

const L = (...points: [number, number][]) => 'M' + points.map(([x, y]) => `${x} ${y}`).join(' L');
const circle = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx + 0.01} ${cy - r}`;

export const JAMO: Record<string, JamoShape> = {
  // ── Basic vowels: a long line, then a short stroke for direction ──
  ㅣ: { strokes: [L([50, 14], [50, 86])] },
  ㅡ: { strokes: [L([14, 52], [86, 52])] },
  ㅏ: {
    strokes: [L([42, 14], [42, 86]), L([42, 50], [68, 50])],
    note: 'The short stroke points right.',
  },
  ㅓ: {
    strokes: [L([32, 50], [58, 50]), L([58, 14], [58, 86])],
    note: 'The short stroke points left.',
  },
  ㅗ: {
    strokes: [L([50, 38], [50, 64]), L([16, 64], [84, 64])],
    note: 'The short stroke points up.',
  },
  ㅜ: {
    strokes: [L([16, 40], [84, 40]), L([50, 40], [50, 66])],
    note: 'The short stroke points down.',
  },
  // ── Y-vowels: double the short stroke ──
  ㅑ: {
    strokes: [L([42, 14], [42, 86]), L([42, 38], [68, 38]), L([42, 62], [68, 62])],
    from: 'ㅏ', added: [2], how: 'stroke', note: 'ㅏ with one more short stroke adds a "y": a → ya.',
  },
  ㅕ: {
    strokes: [L([32, 38], [58, 38]), L([32, 62], [58, 62]), L([58, 14], [58, 86])],
    from: 'ㅓ', added: [1], how: 'stroke', note: 'ㅓ with one more short stroke: eo → yeo.',
  },
  ㅛ: {
    strokes: [L([38, 38], [38, 64]), L([62, 38], [62, 64]), L([16, 64], [84, 64])],
    from: 'ㅗ', added: [1], how: 'stroke', note: 'ㅗ with one more short stroke: o → yo.',
  },
  ㅠ: {
    strokes: [L([16, 40], [84, 40]), L([38, 40], [38, 66]), L([62, 40], [62, 66])],
    from: 'ㅜ', added: [2], how: 'stroke', note: 'ㅜ with one more short stroke: u → yu.',
  },
  // ── Vowels with ㅣ ──
  ㅐ: {
    strokes: [L([32, 14], [32, 86]), L([32, 50], [52, 50]), L([68, 14], [68, 86])],
    from: 'ㅏ', with: 'ㅣ', added: [2], how: 'combine', note: 'ㅏ + ㅣ: a and i blend into ae.',
  },
  ㅔ: {
    strokes: [L([24, 50], [46, 50]), L([46, 14], [46, 86]), L([70, 14], [70, 86])],
    from: 'ㅓ', with: 'ㅣ', added: [2], how: 'combine', note: 'ㅓ + ㅣ: eo and i blend into e.',
  },
  ㅚ: {
    strokes: [L([36, 46], [36, 66]), L([10, 66], [60, 66]), L([74, 14], [74, 86])],
    from: 'ㅗ', with: 'ㅣ', added: [2], how: 'combine', note: 'ㅗ + ㅣ: o and i blend into oe.',
  },
  ㅟ: {
    strokes: [L([10, 40], [60, 40]), L([35, 40], [35, 66]), L([74, 14], [74, 86])],
    from: 'ㅜ', with: 'ㅣ', added: [2], how: 'combine', note: 'ㅜ + ㅣ: u + i → wi.',
  },
  ㅢ: {
    strokes: [L([10, 52], [60, 52]), L([74, 14], [74, 86])],
    from: 'ㅡ', with: 'ㅣ', added: [1], how: 'combine', note: 'ㅡ + ㅣ: eu + i → ui.',
  },
  // ── Combined vowels ──
  ㅒ: {
    strokes: [L([32, 14], [32, 86]), L([32, 38], [52, 38]), L([32, 62], [52, 62]), L([68, 14], [68, 86])],
    from: 'ㅑ', with: 'ㅣ', added: [3], how: 'combine', note: 'ㅑ + ㅣ: ya and i blend into yae.',
  },
  ㅖ: {
    strokes: [L([24, 38], [46, 38]), L([24, 62], [46, 62]), L([46, 14], [46, 86]), L([70, 14], [70, 86])],
    from: 'ㅕ', with: 'ㅣ', added: [3], how: 'combine', note: 'ㅕ + ㅣ: yeo and i blend into ye.',
  },
  ㅘ: {
    strokes: [L([32, 46], [32, 66]), L([10, 66], [54, 66]), L([68, 14], [68, 86]), L([68, 50], [88, 50])],
    from: 'ㅗ', with: 'ㅏ', added: [2, 3], how: 'combine', note: 'ㅗ + ㅏ, said quickly: o + a → wa.',
  },
  ㅙ: {
    strokes: [L([28, 46], [28, 66]), L([8, 66], [48, 66]), L([60, 14], [60, 86]), L([60, 50], [74, 50]), L([86, 14], [86, 86])],
    from: 'ㅗ', with: 'ㅐ', added: [2, 3, 4], how: 'combine', note: 'ㅗ + ㅐ: o + ae → wae.',
  },
  ㅝ: {
    strokes: [L([8, 40], [50, 40]), L([29, 40], [29, 64]), L([54, 56], [72, 56]), L([72, 14], [72, 86])],
    from: 'ㅜ', with: 'ㅓ', added: [2, 3], how: 'combine', note: 'ㅜ + ㅓ: u + eo → wo.',
  },
  ㅞ: {
    strokes: [L([6, 40], [44, 40]), L([25, 40], [25, 64]), L([48, 56], [62, 56]), L([62, 14], [62, 86]), L([84, 14], [84, 86])],
    from: 'ㅜ', with: 'ㅔ', added: [2, 3, 4], how: 'combine', note: 'ㅜ + ㅔ: u + e → we.',
  },
  // ── Basic consonants ──
  ㄱ: { strokes: [L([20, 22], [76, 22], [76, 82])] },
  ㄴ: { strokes: [L([24, 18], [24, 78], [82, 78])] },
  ㄷ: {
    strokes: [L([24, 22], [78, 22]), L([24, 22], [24, 78], [80, 78])],
  },
  ㄹ: { strokes: [L([22, 18], [76, 18], [76, 48]), L([76, 48], [22, 48]), L([22, 48], [22, 82], [80, 82])] },
  ㅁ: { strokes: [L([24, 22], [24, 80]), L([24, 22], [76, 22], [76, 80]), L([24, 80], [76, 80])] },
  ㅂ: {
    strokes: [L([24, 14], [24, 84]), L([76, 14], [76, 84]), L([24, 46], [76, 46]), L([24, 84], [76, 84])],
  },
  ㅅ: { strokes: [L([50, 18], [20, 82]), L([48, 46], [80, 82])] },
  ㅈ: {
    strokes: [L([22, 22], [78, 22]), L([50, 22], [20, 84]), L([48, 50], [80, 84])],
  },
  ㅇ: { strokes: [circle(50, 52, 30)] },
  ㅎ: {
    strokes: [L([50, 8], [50, 20]), L([24, 30], [76, 30]), circle(50, 62, 22)],
  },
  // ── Aspirated: one more stroke, a puff of air ──
  ㅋ: {
    strokes: [L([20, 22], [76, 22], [76, 82]), L([22, 52], [76, 52])],
    from: 'ㄱ', added: [1], how: 'stroke', note: 'ㄱ with one more stroke: g → k, with a puff of air.',
  },
  ㅌ: {
    strokes: [L([24, 22], [78, 22]), L([24, 50], [76, 50]), L([24, 22], [24, 78], [80, 78])],
    from: 'ㄷ', added: [1], how: 'stroke', note: 'ㄷ with one more stroke: d → t, with a puff of air.',
  },
  ㅊ: {
    strokes: [L([50, 8], [50, 18]), L([22, 26], [78, 26]), L([50, 26], [20, 86]), L([48, 54], [80, 86])],
    from: 'ㅈ', added: [0], how: 'stroke', note: 'ㅈ with one more stroke: j → ch, with a puff of air.',
  },
  ㅍ: {
    strokes: [L([18, 22], [82, 22]), L([36, 22], [36, 78]), L([64, 22], [64, 78]), L([14, 78], [86, 78])],
    from: 'ㅂ', how: 'pair', note: 'The aspirated partner of ㅂ: b → p, with a puff of air. Its shape is redrawn rather than added to.',
  },
  // ── Tense: write the letter twice ──
  ㄲ: {
    strokes: [L([10, 22], [44, 22], [44, 82]), L([54, 22], [88, 22], [88, 82])],
    from: 'ㄱ', added: [1], how: 'double', note: 'ㄱ written twice: a tight "kk".',
  },
  ㄸ: {
    strokes: [L([8, 22], [44, 22]), L([8, 22], [8, 78], [46, 78]), L([54, 22], [90, 22]), L([54, 22], [54, 78], [92, 78])],
    from: 'ㄷ', added: [2, 3], how: 'double', note: 'ㄷ written twice: a tight "tt".',
  },
  ㅃ: {
    strokes: [
      L([8, 14], [8, 84]), L([40, 14], [40, 84]), L([8, 46], [40, 46]), L([8, 84], [40, 84]),
      L([58, 14], [58, 84]), L([90, 14], [90, 84]), L([58, 46], [90, 46]), L([58, 84], [90, 84]),
    ],
    from: 'ㅂ', added: [4, 5, 6, 7], how: 'double', note: 'ㅂ written twice: a tight "pp".',
  },
  ㅆ: {
    strokes: [L([28, 20], [10, 82]), L([27, 46], [44, 82]), L([72, 20], [54, 82]), L([71, 46], [90, 82])],
    from: 'ㅅ', added: [2, 3], how: 'double', note: 'ㅅ written twice: a sharp "ss".',
  },
  ㅉ: {
    strokes: [L([8, 22], [44, 22]), L([26, 22], [8, 84]), L([25, 50], [46, 84]), L([54, 22], [90, 22]), L([72, 22], [54, 84]), L([71, 50], [92, 84])],
    from: 'ㅈ', added: [3, 4, 5], how: 'double', note: 'ㅈ written twice: a tight "jj".',
  },
};
