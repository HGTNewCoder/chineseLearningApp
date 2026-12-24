// Generates the vocabulary from the HSK 3.0 syllabus (published November 2025, in force July 2026).
// Run once; output is committed:
//   src/data/lessons.json     lesson index (ids, titles, word ids), bundled with the app
//   src/data/hsk<N>-words.json  pinyin and meaning of HSK 1 and 2 words, bundled with the Chinese course
//   src/data/legacy-words.json  HSK 2.0 words the new syllabus dropped, so learned cards keep working
//   public/vocab/hsk<N>.json  full word details per level, fetched on demand (7 = HSK 7–9, 0 = dropped words)
// Source: https://github.com/drkameleon/complete-hsk-vocabulary (MIT; meanings from CC-CEDICT, CC BY-SA 4.0).
// Usage: npm run vocab
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const charDataDir = dirname(require.resolve('hanzi-writer-data/package.json'));
const SOURCE = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/wordlists/exclusive';
const LEVELS = [1, 2, 3, 4, 5, 6, 7];
const OLD_LEVELS = [1, 2, 3, 4, 5, 6];
const levelName = (level) => (level === 7 ? 'HSK 7–9' : `HSK ${level}`);
const LESSON_SIZE = 10;
/** The Chinese course covers HSK 1 up to this level. */
const COURSE_LEVELS = 2;

const UNUSABLE = /^(surname|(old )?variant of|see |used in|also pr\.|\(old\)|\((slang|Tw|dialect|literary|onom\.|coll\.|military)\))|\(archaic\)|\bsurname\b/i;

// Hand-picked prompts where the source's first sense isn't the HSK meaning.
const OVERRIDES = {
  看: { pinyin: 'kàn', english: 'to see; to look at' },
  听: { pinyin: 'tīng', english: 'to listen; to hear' },
  几: { pinyin: 'jǐ', english: 'how many; a few' },
  回: { pinyin: 'huí', english: 'to return; to go back' },
  本: { pinyin: 'běn', english: '(measure word for books)' },
  太: { pinyin: 'tài', english: 'too (much); very' },
  在: { pinyin: 'zài', english: 'at; in; (located) at' },
  和: { pinyin: 'hé', english: 'and; with' },
  个: { pinyin: 'gè', english: '(general measure word)' },
  家: { pinyin: 'jiā', english: 'home; family' },
  里: { pinyin: 'lǐ', english: 'inside; in' },
  上: { pinyin: 'shàng', english: 'on top; up; above' },
  的: { english: "of; 's (possessive particle)" },
  了: { english: '(completed action marker)' },
  是: { english: 'to be; yes; correct' },
  你: { english: 'you' },
  他: { english: 'he; him' },
  这: { english: 'this; these' },
  那: { english: 'that; those' },
  来: { english: 'to come' },
  没: { pinyin: 'méi', english: "not; haven't" },
  年: { english: 'year' },
  吗: { pinyin: 'ma', english: '(yes/no question particle)' },
  呢: { english: '(particle: "what about...?")' },
  着: { pinyin: 'zhe', english: '(particle: ongoing action, -ing)' },
  吧: { pinyin: 'ba', english: `(particle: suggestion, "let's...")` },
  得: { pinyin: 'de', english: '(particle linking verb and complement)' },
  为: { pinyin: 'wèi', english: 'for; because of' },
  长: { pinyin: 'cháng', english: 'long' },
  别: { english: "don't; other" },
  也: { english: 'also; too' },
  就: { english: 'then; just; at once' },
  些: { english: 'some; a few' },
  二: { english: 'two; 2' },
  号: { english: 'number; day of the month' },
  妻子: { pinyin: 'qī zi', english: 'wife' },
  一起: { english: 'together' },
  大家: { english: 'everyone' },
  // HSK 1
  说: { pinyin: 'shuō', english: 'to speak; to say' },
  还: { pinyin: 'hái', english: 'still; also' },
  都: { pinyin: 'dōu', english: 'all; both' },
  要: { pinyin: 'yào', english: 'to want; to need; going to' },
  会: { pinyin: 'huì', english: 'can (a learned skill); will' },
  能: { pinyin: 'néng', english: 'can; to be able to' },
  可以: { english: 'can; may' },
  对: { pinyin: 'duì', english: 'right; correct; towards' },
  到: { english: 'to arrive; to; until' },
  很: { english: 'very' },
  想: { english: 'to want to; to think; to miss' },
  给: { pinyin: 'gěi', english: 'to give; to; for' },
  点: { english: "o'clock; a little; to order (food)" },
  多: { english: 'many; much; how (old, big…)' },
  两: { english: 'two (of something)' },
  天: { english: 'day; sky' },
  只: { pinyin: 'zhī', english: '(measure word for animals)' },
  后: { pinyin: 'hòu', english: 'behind; after' },
  前: { english: 'front; before; ago' },
  爱: { english: 'to love; to like doing' },
  觉得: { english: 'to think; to feel' },
  月: { english: 'month; moon' },
  见: { pinyin: 'jiàn', english: 'to see; to meet' },
  车: { pinyin: 'chē', english: 'car; vehicle' },
  非常: { english: 'very; extremely' },
  开: { english: 'to open; to turn on; to drive' },
  叫: { english: 'to be called; to call; to shout' },
  钱: { english: 'money' },
  东西: { pinyin: 'dōng xi', english: 'thing; stuff' },
  岁: { english: 'years old' },
  件: { english: '(measure word for clothes and matters)' },
  这里: { pinyin: 'zhè lǐ', english: 'here' },
  那里: { pinyin: 'nà lǐ', english: 'there' },
  哪里: { pinyin: 'nǎ lǐ', english: 'where' },
  女: { pinyin: 'nǚ', english: 'female; woman' },
  男: { english: 'male; man' },
  分: { pinyin: 'fēn', english: 'minute; point; 1/100 yuan' },
  日: { english: 'day; date; sun' },
  玩: { english: 'to play; to have fun' },
  正在: { english: '(doing something) right now' },
  们: { english: '(plural ending for people)' },
  睡: { english: 'to sleep' },
  块: { english: 'yuan (spoken); piece' },
  外: { english: 'outside; foreign' },
  多少: { pinyin: 'duō shao', english: 'how many; how much' },
  哪: { pinyin: 'nǎ', english: 'which' },
  先生: { pinyin: 'xiān sheng', english: 'Mr.; sir; husband' },
  卖: { english: 'to sell' },
  口: { english: 'mouth; (measure word for family members)' },
  歌: { pinyin: 'gē', english: 'song' },
  半: { english: 'half' },
  店: { english: 'shop; store' },
  元: { english: 'yuan (Chinese currency)' },
  边: { pinyin: 'biān', english: 'side' },
  唱: { english: 'to sing' },
  大学: { pinyin: 'dà xué', english: 'university; college' },
  病: { english: 'illness; to be ill' },
  字: { english: 'character; word' },
  热: { english: 'hot' },
  第: { english: '(makes ordinals: first, second…)' },
  打电话: { english: 'to make a phone call' },
  有的: { english: 'some (of them)' },
  喂: { pinyin: 'wéi', english: 'hello? (on the phone)' },
  怎么样: { english: 'how is it?; how about…?' },
  上班: { english: 'to go to work; to be at work' },
  课: { english: 'class; lesson' },
  国: { pinyin: 'guó', english: 'country' },
  同学: { english: 'classmate' },
  雨: { pinyin: 'yǔ', english: 'rain' },
  星期: { english: 'week' },
  星期天: { pinyin: 'xīng qī tiān', english: 'Sunday' },
  星期日: { pinyin: 'xīng qī rì', english: 'Sunday' },
  女士: { english: 'Ms.; lady' },
  贵: { english: 'expensive' },
  便宜: { pinyin: 'pián yi', english: 'cheap; inexpensive' },
  那边: { pinyin: 'nà biān', english: 'over there' },
  外边: { pinyin: 'wài biān', english: 'outside' },
  零: { english: 'zero' },
  小朋友: { english: 'child; little friend' },
  读书: { english: 'to read; to study' },
  一点儿: { english: 'a little; a bit' },
  有点儿: { english: 'a little (too); somewhat' },
  面条儿: { english: 'noodles' },
  好玩儿: { english: 'fun; amusing' },
  汉字: { english: 'Chinese character' },
  汉语: { english: 'Chinese (language)' },
  中文: { english: 'Chinese (language)' },
  不客气: { english: "you're welcome" },
  对不起: { english: "I'm sorry" },
  没关系: { pinyin: 'méi guān xi', english: "it doesn't matter; that's OK" },
  牛奶: { english: 'milk' },
  没有: { english: 'to not have; there is not; have not' },
  // HSK 2
  啊: { pinyin: 'a', english: '(particle: softens or stresses a sentence)' },
  让: { english: 'to let; to ask (someone to do something)' },
  过: { pinyin: 'guò', english: 'to cross; to pass; (past experience marker)' },
  地: { pinyin: 'de', english: '(particle: turns an adjective into an adverb)' },
  跟: { english: 'with; to follow' },
  打: { pinyin: 'dǎ', english: 'to hit; to play (ball games); to call' },
  比: { english: 'than; to compare' },
  还是: { english: 'or (in questions); still' },
  位: { english: '(polite measure word for people)' },
  出来: { pinyin: 'chū lái', english: 'to come out' },
  条: { english: '(measure word for long, thin things)' },
  拿: { english: 'to take; to hold' },
  正: { pinyin: 'zhèng', english: 'just (now); straight' },
  周: { pinyin: 'zhōu', english: 'week' },
  送: { english: 'to give (a gift); to deliver; to see off' },
  不错: { english: 'not bad; pretty good' },
  帮: { pinyin: 'bāng', english: 'to help' },
  站: { english: 'station; to stand' },
  花: { english: 'flower; to spend' },
  球: { english: 'ball' },
  间: { pinyin: 'jiān', english: '(measure word for rooms); between' },
  跑: { pinyin: 'pǎo', english: 'to run' },
  面: { pinyin: 'miàn', english: 'noodles; face; side' },
  下来: { pinyin: 'xià lái', english: 'to come down' },
  回来: { pinyin: 'huí lái', english: 'to come back' },
  回去: { pinyin: 'huí qù', english: 'to go back' },
  起来: { pinyin: 'qǐ lái', english: 'to get up; (after a verb) up' },
  过来: { pinyin: 'guò lái', english: 'to come over' },
  包: { english: 'bag; to wrap' },
  往: { english: 'towards' },
  离: { english: '(distance) from' },
  床: { pinyin: 'chuáng', english: 'bed' },
  教: { pinyin: 'jiāo', english: 'to teach' },
  忘: { english: 'to forget' },
  画: { english: 'to draw; to paint; picture' },
  累: { pinyin: 'lèi', english: 'tired' },
  班: { english: 'class; work shift' },
  左: { pinyin: 'zuǒ', english: 'left' },
  右: { pinyin: 'yòu', english: 'right (side)' },
  下面: { english: 'below; under; next' },
  词: { pinyin: 'cí', english: 'word' },
  酒店: { english: 'hotel' },
  考: { pinyin: 'kǎo', english: 'to take (a test)' },
  游: { pinyin: 'yóu', english: 'to swim; to travel' },
  红色: { english: 'red' },
  题: { english: 'question; problem' },
  不好意思: { english: 'excuse me; sorry; embarrassed' },
  跳舞: { english: 'to dance' },
  晴: { english: 'sunny; clear' },
  开学: { english: 'to start school (a new term)' },
  打车: { english: 'to take a taxi' },
  绿茶: { english: 'green tea' },
  公交车: { english: 'bus' },
  快要: { english: 'about to; soon' },
  飞: { english: 'to fly' },
  动: { english: 'to move' },
  // HSK 3
  把: { pinyin: 'bǎ', english: '(puts the object before the verb); to hold' },
  被: { pinyin: 'bèi', english: 'by (passive marker)' },
  遍: { pinyin: 'biàn', english: '(measure word: times through)' },
  北: { pinyin: 'běi', english: 'north' },
  冰: { pinyin: 'bīng', english: 'ice' },
  才: { pinyin: 'cái', english: 'only (then); just' },
  层: { pinyin: 'céng', english: 'floor; layer' },
  差: { pinyin: 'chà', english: 'to be short of; poor; bad' },
  带: { pinyin: 'dài', english: 'to bring; to take along; belt' },
  地方: { pinyin: 'dì fang', english: 'place' },
  电: { pinyin: 'diàn', english: 'electricity' },
  东: { pinyin: 'dōng', english: 'east' },
  发: { pinyin: 'fā', english: 'to send; to give out' },
  封: { pinyin: 'fēng', english: '(measure word for letters); to seal' },
  刚: { pinyin: 'gāng', english: 'just (a moment ago)' },
  刮: { pinyin: 'guā', english: 'to blow (of wind); to scrape' },
  关: { pinyin: 'guān', english: 'to close; to turn off' },
  或: { pinyin: 'huò', english: 'or' },
  季: { pinyin: 'jì', english: 'season' },
  角: { pinyin: 'jiǎo', english: 'angle; corner; 1/10 yuan' },
  脚: { pinyin: 'jiǎo', english: 'foot' },
  接: { pinyin: 'jiē', english: 'to receive; to answer (the phone); to pick up' },
  节: { pinyin: 'jié', english: '(measure word for classes); festival; section' },
  斤: { pinyin: 'jīn', english: 'jin (500 grams)' },
  句: { pinyin: 'jù', english: '(measure word for sentences); sentence' },
  卡: { pinyin: 'kǎ', english: 'card' },
  可: { pinyin: 'kě', english: 'can; may; but' },
  刻: { pinyin: 'kè', english: 'quarter of an hour; to carve' },
  蓝: { pinyin: 'lán', english: 'blue' },
  老: { pinyin: 'lǎo', english: 'old' },
  辆: { pinyin: 'liàng', english: '(measure word for vehicles)' },
  聊: { pinyin: 'liáo', english: 'to chat' },
  难: { pinyin: 'nán', english: 'difficult' },
  胖: { pinyin: 'pàng', english: 'fat; plump' },
  骑: { pinyin: 'qí', english: 'to ride (a horse or bike)' },
  扫: { pinyin: 'sǎo', english: 'to sweep' },
  室: { pinyin: 'shì', english: 'room' },
  瘦: { pinyin: 'shòu', english: 'thin; slim' },
  树: { pinyin: 'shù', english: 'tree' },
  双: { pinyin: 'shuāng', english: '(measure word for pairs); double' },
  挺: { pinyin: 'tǐng', english: 'quite; rather' },
  行: { pinyin: 'xíng', english: 'OK; to go; to travel' },
  信: { pinyin: 'xìn', english: 'letter; to believe' },
  页: { pinyin: 'yè', english: 'page' },
  员: { pinyin: 'yuán', english: '(person doing a job); member' },
  园: { pinyin: 'yuán', english: 'garden; park' },
  越: { pinyin: 'yuè', english: 'more and more; the more' },
  张: { pinyin: 'zhāng', english: '(measure word for flat things)' },
  照: { pinyin: 'zhào', english: 'to take (a photo); to shine; according to' },
  中: { pinyin: 'zhōng', english: 'middle; in' },
  种: { pinyin: 'zhǒng', english: 'kind; type; (measure word for kinds)' },
  子: { pinyin: 'zǐ', english: 'child; son' },
  总: { pinyin: 'zǒng', english: 'always; total' },
  先: { pinyin: 'xiān', english: 'first; before' },
  // HSK 4
  按: { pinyin: 'àn', english: 'to press; according to' },
  棒: { pinyin: 'bàng', english: 'great; stick' },
  背: { pinyin: 'bèi', english: 'back; to learn by heart' },
  表: { pinyin: 'biǎo', english: 'watch; form; table' },
  部: { pinyin: 'bù', english: 'part; (measure word for films and machines)' },
  当: { pinyin: 'dāng', english: 'to work as; when' },
  倒: { pinyin: 'dào', english: 'to pour; to turn upside down' },
  底: { pinyin: 'dǐ', english: 'bottom; end' },
  顿: { pinyin: 'dùn', english: '(measure word for meals)' },
  弹: { pinyin: 'tán', english: 'to play (piano, guitar)' },
  份: { pinyin: 'fèn', english: '(measure word for portions, papers, jobs)' },
  幅: { pinyin: 'fú', english: '(measure word for pictures)' },
  付: { pinyin: 'fù', english: 'to pay' },
  咳: { pinyin: 'ké', english: 'to cough' },
  共: { pinyin: 'gòng', english: 'altogether; together' },
  厚: { pinyin: 'hòu', english: 'thick' },
  活: { pinyin: 'huó', english: 'to live; alive' },
  既: { pinyin: 'jì', english: 'both (… and …); since' },
  将: { pinyin: 'jiāng', english: 'will; (formal 把)' },
  空: { pinyin: 'kōng', english: 'empty; air' },
  克: { pinyin: 'kè', english: 'gram' },
  困: { pinyin: 'kùn', english: 'sleepy; stuck' },
  俩: { pinyin: 'liǎ', english: 'two (people); both' },
  连: { pinyin: 'lián', english: 'even; to connect' },
  量: { pinyin: 'liàng', english: 'amount; quantity' },
  落: { pinyin: 'luò', english: 'to fall; to drop' },
  嗯: { pinyin: 'èn', english: 'mm; uh-huh' },
  内: { pinyin: 'nèi', english: 'inside; within' },
  牌: { pinyin: 'pái', english: 'brand; sign; playing card' },
  篇: { pinyin: 'piān', english: '(measure word for articles)' },
  琴: { pinyin: 'qín', english: '(string or keyboard) instrument' },
  巧: { pinyin: 'qiǎo', english: 'skilful; what a coincidence' },
  强: { pinyin: 'qiáng', english: 'strong' },
  生意: { pinyin: 'shēng yi', english: 'business' },
  首: { pinyin: 'shǒu', english: '(measure word for songs and poems); first' },
  数: { pinyin: 'shǔ', english: 'to count' },
  帅: { pinyin: 'shuài', english: 'handsome' },
  台: { pinyin: 'tái', english: '(measure word for machines); platform' },
  趟: { pinyin: 'tàng', english: '(measure word for trips)' },
  提: { pinyin: 'tí', english: 'to carry; to mention' },
  咸: { pinyin: 'xián', english: 'salty' },
  响: { pinyin: 'xiǎng', english: 'to ring; loud' },
  项: { pinyin: 'xiàng', english: '(measure word for items, tasks)' },
  熊: { pinyin: 'xióng', english: 'bear' },
  修: { pinyin: 'xiū', english: 'to repair' },
  演: { pinyin: 'yǎn', english: 'to act; to perform' },
  由: { pinyin: 'yóu', english: 'by; from' },
  约: { pinyin: 'yuē', english: 'to make an appointment; about' },
  与: { pinyin: 'yǔ', english: 'and; with' },
  云: { pinyin: 'yún', english: 'cloud' },
  整: { pinyin: 'zhěng', english: 'whole; exactly' },
  重: { pinyin: 'zhòng', english: 'heavy; important' },
  转: { pinyin: 'zhuǎn', english: 'to turn; to transfer' },
  装: { pinyin: 'zhuāng', english: 'to pretend; to install; to pack' },
  座: { pinyin: 'zuò', english: '(measure word for buildings, mountains); seat' },
  棵: { pinyin: 'kē', english: '(measure word for trees and plants)' },
  之: { pinyin: 'zhī', english: '(literary 的)' },
  者: { pinyin: 'zhě', english: '(person who does something)' },
  香: { pinyin: 'xiāng', english: 'fragrant; tasty' },
  假: { pinyin: 'jiǎ', english: 'fake; false' },
  祝: { pinyin: 'zhù', english: 'to wish (someone well)' },
  // HSK 1 and 2
  但: { english: 'but' },
  头: { english: 'head' },
  鸟: { english: 'bird' },
  奶奶: { english: "grandma (father's mother)" },
  爷爷: { english: "grandpa (father's father)" },
  虽然: { english: 'although; even though' },
  本子: { english: 'notebook' },
  手: { english: 'hand' },
  白色: { english: 'white' },
  女孩儿: { english: 'girl' },
  男孩儿: { english: 'boy' },
  小孩儿: { english: 'child; kid' },
  药: { english: 'medicine' },
  肉: { english: 'meat' },
  票: { english: 'ticket' },
  疼: { english: 'to hurt; sore' },
  介绍: { english: 'to introduce' },
  上来: { english: 'to come up' },
  上网: { english: 'to go online' },
  打开: { english: 'to open; to turn on' },
  颜色: { english: 'color' },
  咖啡: { english: 'coffee' },
  地铁: { english: 'subway; metro' },
  这么: { english: 'so; this much; in this way' },
  那么: { english: 'so; that much; then' },
  准备: { english: 'to prepare; to plan to' },
  后面: { english: 'behind; the back' },
  外面: { english: 'outside' },
  前面: { english: 'in front; ahead' },
  出门: { english: 'to go out; to leave home' },
  洗: { english: 'to wash' },
  一会儿: { pinyin: 'yī huìr', english: 'a moment; a little while' },
  路上: { english: 'on the way; on the road' },
  高中: { english: 'high school' },
  阴: { english: 'cloudy; overcast' },
  时: { english: 'when; time' },
  名: { english: '(measure word for people with a role)' },
  车站: { english: 'station; bus stop' },
  洗手间: { english: 'restroom; toilet' },
  最: { english: 'most; -est' },
  楼: { english: 'building; floor' },
  等: { english: 'to wait' },
  右边: { english: 'right side' },
  左边: { english: 'left side' },
  外国: { english: 'foreign country' },
  爱好: { english: 'hobby; to be fond of' },
  出: { english: 'to go out; to come out' },
  出国: { english: 'to go abroad' },
  次: { english: '(measure word: times)' },
  你好: { pinyin: 'nǐ hǎo', english: 'hello' },
  一下: { pinyin: 'yī xià', english: '(after a verb: briefly, a bit)' },
  这个: { pinyin: 'zhè ge', english: 'this; this one' },
  那个: { pinyin: 'nà ge', english: 'that; that one' },
  哪个: { pinyin: 'nǎ ge', english: 'which; which one' },
  没事: { pinyin: 'méi shì', english: 'it’s nothing; to be free' },
  // HSK 5
  薄: { pinyin: 'báo', english: 'thin' },
  便: { pinyin: 'biàn', english: 'then (formal 就); convenient' },
  朝: { pinyin: 'cháo', english: 'towards; dynasty' },
  称: { pinyin: 'chēng', english: 'to call; to weigh' },
  臭: { pinyin: 'chòu', english: 'smelly' },
  处: { pinyin: 'chù', english: 'place; department' },
  大爷: { pinyin: 'dà ye', english: 'uncle (polite, for older men)' },
  调: { pinyin: 'tiáo', english: 'to adjust; to mix' },
  切: { pinyin: 'qiē', english: 'to cut; to slice' },
  挑: { pinyin: 'tiāo', english: 'to choose; to pick' },
  系: { pinyin: 'xì', english: 'department; to tie' },
  扇: { pinyin: 'shàn', english: 'fan; (measure word for doors, windows)' },
  挣: { pinyin: 'zhèng', english: 'to earn' },
  涨: { pinyin: 'zhǎng', english: 'to rise (prices, water)' },
  划: { pinyin: 'huá', english: 'to row; to scratch; to swipe' },
  结: { pinyin: 'jié', english: 'to tie; knot' },
  哦: { pinyin: 'ò', english: 'oh (I see)' },
  匹: { pinyin: 'pǐ', english: '(measure word for horses, cloth)' },
  // HSK 6
  播种: { pinyin: 'bō zhǒng', english: 'to sow seeds' },
  番: { pinyin: 'fān', english: '(measure word: a round, a kind)' },
  好学: { pinyin: 'hào xué', english: 'eager to learn' },
  看好: { pinyin: 'kàn hǎo', english: 'to expect to do well' },
  卷: { pinyin: 'juǎn', english: 'to roll up; roll' },
  淋: { pinyin: 'lín', english: 'to get wet; to pour on' },
  率: { pinyin: 'lǜ', english: 'rate; ratio' },
  铺: { pinyin: 'pū', english: 'to spread; to pave' },
  吓: { pinyin: 'xià', english: 'to scare; to frighten' },
  粘: { pinyin: 'zhān', english: 'to stick; to glue' },
  撒: { pinyin: 'sǎ', english: 'to scatter; to spill' },
  塞: { pinyin: 'sāi', english: 'to stuff; to squeeze in' },
  散: { pinyin: 'sàn', english: 'to break up; to scatter' },
  曲: { pinyin: 'qǔ', english: 'song; tune' },
  侧: { pinyin: 'cè', english: 'side' },
  // HSK 7–9
  剥: { pinyin: 'bāo', english: 'to peel; to shell' },
  炮: { pinyin: 'pào', english: 'cannon; firecracker' },
  佛: { pinyin: 'fó', english: 'Buddha' },
  虾: { pinyin: 'xiā', english: 'shrimp; prawn' },
  拽: { pinyin: 'zhuài', english: 'to pull; to drag' },
  逮: { pinyin: 'dǎi', english: 'to catch' },
  哄: { pinyin: 'hǒng', english: 'to coax; to soothe (a child)' },
  幢: { pinyin: 'zhuàng', english: '(measure word for buildings)' },
  扛: { pinyin: 'káng', english: 'to carry on the shoulder' },
  熨: { pinyin: 'yùn', english: 'to iron' },
  驮: { pinyin: 'tuó', english: 'to carry on the back' },
  扒: { pinyin: 'bā', english: 'to cling to; to dig up' },
  揣: { pinyin: 'chuāi', english: "to tuck into one's clothes" },
  豁: { pinyin: 'huō', english: 'to break open; to go all out' },
  // HSK 3.
  只有: { pinyin: 'zhǐ yǒu', english: 'only; only if' },
  以为: { pinyin: 'yǐ wéi', english: 'to think (wrongly)' },
  干: { pinyin: 'gān', english: 'dry' },
  加: { pinyin: 'jiā', english: 'to add; plus' },
  一块儿: { pinyin: 'yí kuàir', english: 'together' },
  聊天儿: { pinyin: 'liáo tiānr', english: 'to chat' },
  沙发: { pinyin: 'shā fā', english: 'sofa' },
  一般: { pinyin: 'yì bān', english: 'ordinary; generally' },
  黄色: { pinyin: 'huáng sè', english: 'yellow' },
  后天: { pinyin: 'hòu tiān', english: 'the day after tomorrow' },
  关机: { pinyin: 'guān jī', english: 'to turn off (a device)' },
  开机: { pinyin: 'kāi jī', english: 'to turn on (a device)' },
  外地: { pinyin: 'wài dì', english: 'other parts of the country' },
  马: { pinyin: 'mǎ', english: 'horse' },
  叔叔: { pinyin: 'shū shu', english: 'uncle (father’s younger brother)' },
  阿姨: { pinyin: 'ā yí', english: 'aunt; auntie' },
  爱人: { pinyin: 'ài ren', english: 'husband or wife' },
  米: { pinyin: 'mǐ', english: 'metre; rice' },
  草: { pinyin: 'cǎo', english: 'grass' },
  牙: { pinyin: 'yá', english: 'tooth' },
  市: { pinyin: 'shì', english: 'city; market' },
  相机: { pinyin: 'xiàng jī', english: 'camera' },
  晚点: { pinyin: 'wǎn diǎn', english: '(of trains, planes) delayed' },
  过节: { pinyin: 'guò jié', english: 'to celebrate a festival' },
  游客: { pinyin: 'yóu kè', english: 'tourist' },
  字典: { pinyin: 'zì diǎn', english: 'character dictionary' },
  词典: { pinyin: 'cí diǎn', english: 'dictionary' },
  向: { pinyin: 'xiàng', english: 'towards' },
  其他: { pinyin: 'qí tā', english: 'other; the rest' },
  可是: { pinyin: 'kě shì', english: 'but; however' },
  出生: { pinyin: 'chū shēng', english: 'to be born' },
  号码: { pinyin: 'hào mǎ', english: 'number' },
  冰箱: { pinyin: 'bīng xiāng', english: 'refrigerator' },
  声: { pinyin: 'shēng', english: 'sound; (measure word for sounds)' },
  大人: { pinyin: 'dà ren', english: 'adult; grown-up' },
  老人: { pinyin: 'lǎo rén', english: 'old person' },
  以下: { pinyin: 'yǐ xià', english: 'or less; below' },
  以上: { pinyin: 'yǐ shàng', english: 'or more; above' },
  得分: { pinyin: 'dé fēn', english: 'to score' },
  来自: { pinyin: 'lái zì', english: 'to come from' },
  运动会: { pinyin: 'yùn dòng huì', english: 'sports day; sports meeting' },
  懂得: { pinyin: 'dǒng de', english: 'to understand; to know' },
  难过: { pinyin: 'nán guò', english: 'sad' },
  急: { pinyin: 'jí', english: 'urgent; anxious' },
  放学: { pinyin: 'fàng xué', english: 'to finish school for the day' },
  班级: { pinyin: 'bān jí', english: 'class (at school)' },
  笔记本: { pinyin: 'bǐ jì běn', english: 'notebook; laptop' },
  空调: { pinyin: 'kōng tiáo', english: 'air conditioner' },
  大熊猫: { pinyin: 'dà xióng māo', english: 'giant panda' },
  丢: { pinyin: 'diū', english: 'to lose; to throw' },
  毛: { pinyin: 'máo', english: 'hair; feather; 1/10 yuan' },
  短裤: { pinyin: 'duǎn kù', english: 'shorts' },
  认得: { pinyin: 'rèn de', english: 'to recognize; to know' },
  邮件: { pinyin: 'yóu jiàn', english: 'mail; email' },
  邮箱: { pinyin: 'yóu xiāng', english: 'mailbox; email address' },
  西方: { pinyin: 'xī fāng', english: 'the West' },
  东方: { pinyin: 'dōng fāng', english: 'the East' },
  名人: { pinyin: 'míng rén', english: 'famous person' },
  感冒: { pinyin: 'gǎn mào', english: 'to catch a cold; a cold' },
  窗: { pinyin: 'chuāng', english: 'window' },
  袋子: { pinyin: 'dài zi', english: 'bag; sack' },
  动车: { pinyin: 'dòng chē', english: 'high-speed train; bullet train' },
  换乘: { pinyin: 'huàn chéng', english: 'to change (trains, buses)' },
  聚餐: { pinyin: 'jù cān', english: 'to have a meal together' },
  入住: { pinyin: 'rù zhù', english: 'to check in (at a hotel); to move in' },
  扫码: { pinyin: 'sǎo mǎ', english: 'to scan a code' },
  身: { pinyin: 'shēn', english: 'body; (measure word for a set of clothes)' },
  使馆: { pinyin: 'shǐ guǎn', english: 'embassy' },
  售票员: { pinyin: 'shòu piào yuán', english: 'ticket seller; conductor' },
  头痛: { pinyin: 'tóu tòng', english: 'headache; to have a headache' },
  网购: { pinyin: 'wǎng gòu', english: 'to shop online' },
  味: { pinyin: 'wèi', english: 'taste; smell' },
  线上: { pinyin: 'xiàn shàng', english: 'online' },
  线下: { pinyin: 'xiàn xià', english: 'offline; in person' },
  纸巾: { pinyin: 'zhǐ jīn', english: 'paper towel; tissue' },
  转发: { pinyin: 'zhuǎn fā', english: 'to forward (a message); to repost' },
  自习: { pinyin: 'zì xí', english: 'to study by oneself' },
  冰激凌: { pinyin: 'bīng jī líng', english: 'ice cream' },
  电子书: { pinyin: 'diàn zǐ shū', english: 'e-book' },
  红绿灯: { pinyin: 'hóng lǜ dēng', english: 'traffic lights' },
  检票: { pinyin: 'jiǎn piào', english: 'to check tickets' },
};

// Choose the reading with the most usable senses (the main one in practice),
// then keep its first few senses so the prompt stays short.
function pickForm(forms) {
  let best = null;
  // A capitalized reading next to a plain one is a surname or a place.
  const plain = forms.filter((f) => /^\p{Ll}/u.test(f.transcriptions.pinyin));
  for (const form of plain.length ? plain : forms) {
    const senses = form.meanings.flatMap((m) => m.split('; ')).filter((m) => !UNUSABLE.test(m));
    if (!best || senses.length > best.senses.length) best = { form, senses };
  }
  const senses = best.senses.length ? best.senses : best.form.meanings;
  return { pinyin: best.form.transcriptions.pinyin, english: senses.slice(0, 3).join('; ') };
}

/** 点儿 is one syllable: "yī diǎn r" → "yī diǎnr". */
const joinErhua = (hanzi, pinyin) => (hanzi.endsWith('儿') ? pinyin.replace(/ r$/, 'r') : pinyin);
const drawable = (hanzi) => /^\p{Script=Han}+$/u.test(hanzi) && [...hanzi].every((c) => existsSync(join(charDataDir, `${c}.json`)));

function toWord(entry, hanzi, level) {
  const word = { id: hanzi, hanzi, ...pickForm(entry.forms), ...OVERRIDES[hanzi], hsk: level };
  return { ...word, pinyin: joinErhua(hanzi, word.pinyin) };
}

async function fetchLevel(path) {
  const res = await fetch(`${SOURCE}/${path}.json`);
  if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
  return (await res.json()).sort((a, b) => (a.frequency ?? 1e9) - (b.frequency ?? 1e9));
}

// Phrases of the official HSK 1 list (chinesetest.cn/syllabus) that the source leaves out. They go last,
// so the lessons before them keep their words.
const MISSING = { 1: ['你好', '一下', '这个', '那个', '哪个', '没事'], 3: ['冰激凌', '电子书', '红绿灯', '检票'], 4: ['窗', '袋子', '动车', '换乘', '聚餐', '入住', '扫码', '身', '使馆', '售票员', '头痛', '网购', '味', '线上', '线下', '纸巾', '转发', '自习'] };

const seen = new Set();
const skipped = [];
const lessons = [];
mkdirSync(join(root, 'public/vocab'), { recursive: true });

for (const level of LEVELS) {
  const entries = await fetchLevel(`newest/${level}`);
  const words = [];
  for (const entry of entries) {
    const hanzi = entry.simplified.trim();
    if (seen.has(hanzi)) continue;
    if (!drawable(hanzi)) {
      skipped.push(hanzi);
      continue;
    }
    seen.add(hanzi);
    words.push(toWord(entry, hanzi, level));
  }

  for (const hanzi of MISSING[level] ?? []) {
    if (seen.has(hanzi)) continue;
    seen.add(hanzi);
    words.push({ id: hanzi, hanzi, ...OVERRIDES[hanzi], hsk: level });
  }

  for (let i = 0; i < words.length; i += LESSON_SIZE) {
    const number = i / LESSON_SIZE + 1;
    lessons.push({
      id: `hsk${level}-${number}`,
      title: `${levelName(level)} · Lesson ${number}`,
      hsk: level,
      number,
      wordIds: words.slice(i, i + LESSON_SIZE).map((w) => w.id),
    });
  }
  writeFileSync(join(root, `public/vocab/hsk${level}.json`), JSON.stringify(words) + '\n');
  if (level <= COURSE_LEVELS) {
    const compact = Object.fromEntries(words.map((w) => [w.hanzi, [w.pinyin, w.english]]));
    writeFileSync(join(root, `src/data/hsk${level}-words.json`), JSON.stringify(compact) + '\n');
  }
  console.log(`${levelName(level)}: ${words.length} words`);
}

// Words learners may already have in their review deck or decks, although the new syllabus left them out.
const dropped = [];
for (const level of OLD_LEVELS) {
  for (const entry of await fetchLevel(`old/${level}`)) {
    const hanzi = entry.simplified.trim();
    if (seen.has(hanzi) || dropped.some((w) => w.id === hanzi) || !drawable(hanzi)) continue;
    dropped.push(toWord(entry, hanzi, 0));
  }
}
writeFileSync(join(root, 'public/vocab/hsk0.json'), JSON.stringify(dropped) + '\n');
writeFileSync(join(root, 'src/data/legacy-words.json'), JSON.stringify(dropped.map((w) => w.id)) + '\n');
console.log(`Kept from HSK 2.0: ${dropped.length} words`);

writeFileSync(join(root, 'src/data/lessons.json'), JSON.stringify(lessons) + '\n');
console.log(`Wrote ${lessons.length} lessons (${seen.size} words)`);
if (skipped.length) console.log(`Skipped (no stroke data or not only characters): ${skipped.join(' ')}`);
