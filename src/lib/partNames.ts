import type { CharNote, CharPart } from '../data/chinese/characters';

/**
 * Learners see the parts of a character by their Chinese name: "Bộ xīn" and "Chữ nǐ", never a Sino-Vietnamese reading.
 * The notes in src/data/chinese still carry short Vietnamese labels ("Bộ Tâm", "Chữ Nễ"), which tell twins such as
 * 月 (moon) and 月 (flesh) apart while writing. This file turns them into pinyin when the course is put together.
 */
const READINGS = `
一yī 二èr 亻rén 人rén 儿ér 八bā 冫bīng 刀dāo 刂dāo 力lì 勹bāo 厶sī 又yòu 讠yán 口kǒu 土tǔ 大dà 女nǚ 子zǐ 宀mián 寸cùn
山shān 巾jīn 广guǎng 廾gǒng 彡shān 彳chì 忄xīn 扌shǒu 氵shuǐ 犭quǎn 艹cǎo 辶chuò 门mén 饣shí 纟mì 夕xī 户hù 心xīn 手shǒu
攵pū 攴pū 戈gē 斤jīn 日rì 月yuè 木mù 止zhǐ 欠qiàn 父fù 牙yá 牛niú 王yù 灬huǒ 爫zhǎo 爪zhǎo 见jiàn 贝bèi 玉yù 田tián
疒nè 目mù 立lì 衤yī 矢shǐ 禾hé 穴xué 钅jīn 鸟niǎo 页yè 虫chóng 糸mì 舌shé ⺮zhú 走zǒu 足zú 酉yǒu 豕shǐ 雨yǔ 十shí 卩jié
㔾jié 厂chǎng 匚fāng 尸shī 工gōng 弓gōng 小xiǎo 马mǎ 车chē 火huǒ 水shuǐ 犬quǎn 礻shì 示shì 石shí 皿mǐn 白bái 米mǐ 羊yáng
耳ěr 衣yī 竹zhú 言yán 身shēn 骨gǔ ⺗xīn 冖mì 卜bǔ 囗wéi 夂zhǐ 彐jì 歹dǎi 殳shū 毛máo 瓦wǎ 癶bō 缶fǒu 羽yǔ 耂lǎo 舛chuǎn
舟zhōu 虍hū 豸zhì 辛xīn 釆biàn 隹zhuī 革gé 食shí 鱼yú 齿chǐ 龵shǒu
万wàn 三sān 上shàng 不bù 两liǎng 並bìng 乃nǎi 乑zhòng 九jiǔ 也yě 亍chù 云yún 从cóng 你nǐ 兄xiōng 兑duì 入rù 关guān 几jī
凡fán 勺sháo 匕bǐ 去qù 友yǒu 可kě 合hé 吏lì 圭guī 垂chuí 壴zhǔ 多duō 夫fū 头tóu 寺sì 少shǎo 尔ěr 己jǐ 巳sì 市shì 支zhī
故gù 斗dǒu 旦dàn 更gèng 本běn 束shù 林lín 次cì 步bù 泉quán 片piàn 甘gān 疋shū 皃mào 而ér 聿yù 自zì 至zhì 角jiǎo 谷gǔ
豆dòu 酋qiú 里lǐ 镸cháng 青qīng 音yīn 首shǒu 行xíng
非fēi 弋yì 台tái 了liǎo 𠂢pài 罒wǎng 元yuán 丸wán 巩gǒng 艮gèn 军jūn 贵guì 存cún 任rèn 今jīn 卂xùn 鬼guǐ 刃rèn 由yóu 冗rǒng 它tā 屚lòu
臣chén 苟gǒu 象xiàng 啇dí 莫mò 幺yāo 册cè 叀zhuān 旁páng 击jī 比bǐ 登dēng
`;
const PINYIN = new Map(READINGS.trim().split(/\s+/).map((entry) => [[...entry][0], [...entry].slice(1).join('')]));

/** Radicals that share a glyph with another one, by the label they have in the notes. */
const TWINS: Record<string, string> = { 'Bộ Nhục': 'ròu', 'Bộ Phụ:阝': 'fù', 'Bộ Ấp:阝': 'yì' };

function partName({ glyph, name, role, read }: CharPart): string {
  // "Phần bên phải" and "Nét chấm" say where the part is.
  const [, kind, note = ''] = /^(Bộ|Chữ)(?![^\s,])[^,]*(,.*)?$/.exec(name) ?? [];
  if (!kind) return name;
  const pinyin = (role === 'sound' && read) || TWINS[name] || TWINS[`${name}:${glyph}`] || PINYIN.get(glyph);
  if (!pinyin) throw new Error(`${glyph} (${name}) needs its pinyin in partNames.ts`);
  // 步 is a word whose Vietnamese label happens to be "Bộ".
  return `${name === 'Bộ' ? 'Chữ' : kind} ${pinyin}${note}`;
}

const lower = (text: string) => text[0].toLowerCase() + text.slice(1);

export function pinyinNames(note: CharNote): CharNote {
  if (!note.parts) return note;
  let story = note.story;
  const parts = note.parts.map((part) => {
    const name = partName(part);
    // Stories shorten "Bộ Nhân đứng" to "Bộ Nhân", and write "bộ Nhân" inside a sentence.
    if (name !== part.name) {
      for (const label of [part.name, part.name.replace(/ đứng$/, '')]) {
        story = story?.replaceAll(label, name).replaceAll(lower(label), lower(name));
      }
    }
    return { ...part, name };
  });
  return { ...note, story, parts };
}
