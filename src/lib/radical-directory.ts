import examples from '../data/radical-examples.json';
import glosses from '../data/radical-glosses.json';

const variants: Record<string, string> = {
  人: '亻', 刀: '刂', 卩: '㔾', 小: '⺌', 尢: '尣', 巛: '川', 彐: '彑', 心: '忄 ⺗', 戶: '户 戸',
  手: '扌', 攴: '攵', 无: '旡', 歹: '歺', 毋: '毌', 水: '氵 氺', 火: '灬', 爪: '爫', 爿: '丬',
  牛: '牜', 犬: '犭', 玉: '王', 疋: '⺪', 示: '礻', 竹: '⺮', 糸: '糹 纟', 网: '罒 罓',
  羊: '⺶ ⺷', 老: '耂', 肉: '月 ⺼', 艸: '艹', 衣: '衤', 襾: '覀 西', 見: '见', 言: '訁 讠',
  貝: '贝', 足: '⻊', 車: '车', 辵: '辶', 邑: '阝 (phải)', 金: '釒 钅', 長: '长', 門: '门',
  阜: '阝 (trái)', 靑: '青', 韋: '韦', 頁: '页', 風: '风', 飛: '飞', 食: '飠 饣', 馬: '马',
  鬥: '斗', 魚: '鱼', 鳥: '鸟', 鹵: '卤', 麥: '麦', 黃: '黄', 黽: '黾', 齊: '齐', 齒: '齿',
  龍: '龙', 龜: '龟',
};
// Last Kangxi number in each stroke-count group, from 1 to 17 strokes.
const strokeEnds = [6, 29, 60, 94, 117, 146, 166, 175, 186, 194, 200, 204, 208, 210, 211, 213, 214];

// The other groups have dictionary examples whose modern meaning can be unrelated.
const related = new Set('一二人入八冫几刀力勹卜口囗土士夕大女子宀寸小山巛工己巾弓彳心戈戶手支斗斤方无日月木欠止歹毋比毛氏气水火爪父爻片牙牛犬玄玉瓜瓦甘生用田疒白皮皿目矛矢石示禾穴立竹米糸缶网羊羽老而耒耳肉臣自至臼舌舛舟色艸虍虫血行衣見角言谷豆豕豸貝走足身車辛辰邑酉里金長門阜隹雨靑非面革韭音頁風飛食首香馬骨高髟鬥鬯鬲鬼魚鳥鹵鹿麥麻黃黍黑黹鼎鼓鼠鼻齊齒龍龜龠');

function fold(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

export const radicalDirectory = Array.from({ length: 214 }, (_, index) => {
  const number = index + 1;
  const glyph = String.fromCodePoint(0x2f00 + index).normalize('NFKC');
  const forms = variants[glyph] ?? '';
  const words = examples[glyph as keyof typeof examples];
  const glossKey = [glyph, ...forms.split(' ')].find(form => Object.hasOwn(glosses, form)) as keyof typeof glosses;
  const gloss = glosses[glossKey].split('.')[0];
  const strokes = strokeEnds.findIndex(end => number <= end) + 1;
  const searchText = fold([glyph, forms, gloss, ...words.flat()].join(' '));
  return { number, glyph, forms, gloss, strokes, words, meaningRelated: related.has(glyph), searchText };
});

export function searchRadicals(query: string, strokes = 0) {
  const key = fold(query.trim());
  return radicalDirectory.filter(entry => (!strokes || entry.strokes === strokes)
    && (/^\d+$/.test(key) ? String(entry.number) === key : entry.searchText.includes(key)));
}
