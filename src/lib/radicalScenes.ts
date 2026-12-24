import type { CharNote } from '../data/chinese/characters';

/**
 * Radicals taught with a picture: the thing itself, then the character written on top of it, then (when it looks
 * clearly different inside other characters) that form, and a few characters that have it.
 * No explanations: the learner makes the link between picture and strokes. The drawings are in radicalPictures.ts.
 */
export type Point = [x: number, y: number];
export type Side = 'left' | 'right' | 'top' | 'bottom';

/** One radical with everything its card shows. It travels with the lesson that teaches it. */
export interface Radical {
  /** Its picture. The glyph itself, or the pinyin when two radicals look the same (月, 阝). */
  id: string;
  glyph: string;
  pinyin: string;
  meaning: string;
  side?: { char: string; strokes: number[]; form: string; caption: string };
  examples: { char: string; pinyin: string; meaning: string; strokes: number[] }[];
  caption: string;
}

/**
 * `id glyph pinyin | meaning | example characters | what such characters are about | form character position`.
 * Leave out what they are about when that would not be true of the examples.
 */
const LIST = `
人 人 rén|người|你 他 休|người|亻 你 left
女 女 nǚ|phụ nữ|她 妈 姐|phụ nữ
子 子 zǐ|đứa trẻ|孩 学 好|trẻ con
木 木 mù|cây, gỗ|椅 桌 休|cây hoặc đồ bằng gỗ
言 言 yán|lời nói|说 话 语|việc nói|讠 说 left
宀 宀 mián|mái nhà|家 室 客|nhà cửa
心 心 xīn|trái tim|想 忙 情|suy nghĩ, tình cảm|忄 忙 left
又 又 yòu|bàn tay|友 取 受|
走 走 zǒu|chạy, đi|起 超 赶|việc đi, chạy
水 水 shuǐ|nước|洗 河 泳|nước|氵 洗 left
糸 糸 mì|sợi tơ|红 线 纸|sợi, chỉ, vải|纟 红 left
雨 雨 yǔ|mưa|雪 零|
口 口 kǒu|cái miệng|叫 吃 喝|việc làm bằng miệng
夕 夕 xī|buổi tối|名 外 梦|
日 日 rì|mặt trời|明 晚 晴|mặt trời, thời gian
囗 囗 wéi|vây quanh|国 园 围|nơi có ranh giới bao quanh
玉 玉 yù|viên ngọc|球 玩 环||王 球 left
矢 矢 shǐ|mũi tên|短 矮 医|
父 父 fù|người cha|爸 爷|cha, ông
ròu 月 ròu|thịt, cơ thể|脸 腿 肚|bộ phận cơ thể
豕 豕 shǐ|con lợn|家|
yì 阝 yì|vùng đất, thành phố|邻 郊 邮|
田 田 tián|ruộng|男 里 界|
力 力 lì|sức lực|动 办 助|việc dùng sức
山 山 shān|núi|岁 密|
yuè 月 yuè|mặt trăng|明 期 望|
大 大 dà|to lớn|天 太 美|
土 土 tǔ|đất|场 城 块|đất đai
火 火 huǒ|lửa|热 灯 烧|lửa, sức nóng|灬 热 bottom
刀 刀 dāo|con dao|分 刻 划|việc cắt, chia|刂 别 right
金 金 jīn|kim loại, vàng|钱 钟 铁|kim loại|钅 钱 left
广 广 guǎng|ngôi nhà|床 店 座|
目 目 mù|con mắt|看 眼 睡|mắt
见 见 jiàn|nhìn thấy|视 观 觉|việc nhìn
欠 欠 qiàn|há miệng|歌 吹 欢|
手 手 shǒu|bàn tay|打 找 拿|việc làm bằng tay|扌 打 left
食 食 shí|đồ ăn|饭 饿 饱|ăn uống|饣 饭 left
艹 艹 cǎo|cây cỏ|花 茶 菜|cây cỏ
鸟 鸟 niǎo|con chim|鸡|chim, gà
虫 虫 chóng|côn trùng|蛋|
辶 辶 chuò|bước đi|道 进 远|đường đi
贝 贝 bèi|vỏ sò, tiền|贵 费 购|tiền bạc
牛 牛 niú|con bò|物 特 件|
犬 犬 quǎn|con chó|狗 猫|thú vật|犭 狗 left
穴 穴 xué|hang, lỗ|空 窗 穿|chỗ trống, cái lỗ
斤 斤 jīn|cái rìu|断 折 新|
fù 阝 fù|gò đất|院 阳 阴|
户 户 hù|cánh cửa|房|
门 门 mén|cổng, cửa|间 闹 阅|
戈 戈 gē|ngọn giáo|找 戏 划|
禾 禾 hé|cây lúa|秋 种 香|
舌 舌 shé|cái lưỡi|话 甜 活|
页 页 yè|cái đầu|颜 题 顾|
止 止 zhǐ|bàn chân|步 正 此|
巾 巾 jīn|khăn vải|帽 刷 帮|
冫 冫 bīng|băng, nước đá|冷 冰 凉|sự lạnh
彳 彳 chì|bước đi|往 行 得|
疒 疒 nè|bệnh tật|病 疼 瘦|bệnh tật
竹 竹 zhú|cây tre|笔 箱 筷|đồ làm bằng tre|⺮ 笔 top
`;

interface Entry {
  id: string;
  glyph: string;
  pinyin: string;
  meaning: string;
  examples: string[];
  about?: string;
  side?: { form: string; char: string; at: Side };
}

export const RADICAL_LIST: Entry[] = LIST.trim()
  .split('\n')
  .map((line) => {
    const [head, meaning, examples, about, side] = line.split('|');
    const [id, glyph, pinyin] = head.split(' ');
    const [form, char, at] = side?.split(' ') ?? [];
    return { id, glyph, pinyin, meaning, examples: examples.split(' '), about: about || undefined, side: side ? { form, char, at: at as Side } : undefined };
  });

const formsOf = (entry: Entry) => [entry.glyph, ...(entry.side ? [entry.side.form] : []), ...(entry.id === '手' ? ['龵'] : [])];
/** 月 and 阝 are two radicals each, so the name decides: "Bộ ròu" or "Bộ yuè". */
const isPart = (entry: Entry, part: { glyph: string; name: string }) => formsOf(entry).includes(part.glyph) && part.name === `Bộ ${entry.pinyin}`;

const PLACE: Record<Side, string> = { left: 'bên trái', right: 'bên phải', top: 'phía trên', bottom: 'phía dưới' };

/** Fills in the readings, meanings and strokes from the character notes. */
export function buildRadical(entry: Entry, notes: Record<string, CharNote>): Radical {
  const { id, glyph, pinyin, meaning, about, side } = entry;
  const strokesIn = (char: string) => {
    const part = notes[char]?.parts?.find((p) => isPart(entry, p));
    if (!part) throw new Error(`${char} does not have the radical ${glyph} (${pinyin})`);
    return part.strokes;
  };
  const shape = side && side.at !== 'top' && side.at !== 'bottom' ? side.form : glyph;
  return {
    id,
    glyph,
    pinyin,
    meaning,
    side: side && { char: side.char, form: side.form, strokes: strokesIn(side.char), caption: `Khi đứng ${PLACE[side.at]} chữ khác, ${glyph} thu gọn lại thành ${side.form}. Vẫn là bộ ${pinyin}.` },
    examples: entry.examples.map((char) => ({ char, pinyin: notes[char]?.pinyin, meaning: notes[char]?.meaning.split(/[;,]/)[0], strokes: strokesIn(char) })),
    caption: about ? `Chữ có ${shape} thường nói về ${about}.` : '',
  };
}

/** The radicals a character brings along: itself, or the parts that hint at its meaning. */
export function radicalsOf(char: string, note?: CharNote): Entry[] {
  const itself = RADICAL_LIST.filter((r) => r.glyph === char && r.id !== 'ròu');
  const parts = (note?.parts ?? []).filter((p) => p.role === 'meaning').flatMap((p) => RADICAL_LIST.filter((r) => isPart(r, p)));
  return [...itself, ...parts];
}

export type RadicalScene = 'picture' | 'write' | 'side' | 'examples';
export const radicalScenes = (radical: Pick<Radical, 'side'>): RadicalScene[] => ['picture', 'write', ...(radical.side ? (['side'] as const) : []), 'examples'];

/** The same line with `count` evenly spaced points, so two lines can be blended point by point. */
export function resample(line: Point[], count = 32): Point[] {
  const steps = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const total = steps.reduce((a, b) => a + b, 0);
  let segment = 0;
  let before = 0;
  return Array.from({ length: count }, (_, i): Point => {
    const target = (total * i) / (count - 1);
    while (segment < steps.length - 1 && before + steps[segment] < target) before += steps[segment++];
    const t = Math.min(1, (target - before) / (steps[segment] || 1));
    const [a, b] = [line[segment], line[segment + 1]];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
}

/** Both lines need the same number of points. */
export const blend = (from: Point[], to: Point[], t: number): Point[] => from.map(([x, y], i) => [x + (to[i][0] - x) * t, y + (to[i][1] - y) * t]);

/** Stroke data points up from the baseline; SVG points down. */
export const flipLine = (median: number[][]): Point[] => median.map(([x, y]) => [x, 900 - y]);
