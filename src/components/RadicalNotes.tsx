import type { Word } from '../lib/types';
import glosses from '../data/context-glosses.json';
import indexed from '../data/component-notes.json';
import radicalGlosses from '../data/radical-glosses.json';
import { lessonRadicals } from '../lib/radicals';

// These are learning notes for modern simplified forms. Mnemonics are labelled explicitly.
const notes: Record<string, [string, string, string[], string]> = {
  客: ['kè', 'khách', ['Bộ 宀 (mián) ở trên là mái nhà.', 'Chữ 各 (gè, mỗi/từng) ở dưới cũng gợi âm cổ của 客. Trong 各 có 夂 (zhǐ, đến sau) ở trên và 口 (kǒu, miệng) ở dưới.'], 'Hình dung người từ phương xa đến dưới mái nhà. Đó là khách.'],
  厅: ['tīng', 'sảnh, phòng lớn', ['Bộ 厂 (chǎng) bao phía trên và bên trái, có hình sườn núi hoặc mái che.', 'Chữ 丁 (dīng) ở trong. Khi đứng riêng, 丁 có thể chỉ đinh tráng. Trong chữ 厅, 丁 gợi cách đọc tīng.'], 'Mẹo nhớ: hình dung một gian sảnh rộng dưới mái che.'],
  你: ['nǐ', 'bạn', ['亻 (rén) bên trái là dạng viết của 人, chỉ người.', '尔 (ěr) ở bên phải.'], 'Bộ rén giúp nhận ra 你 là từ dùng để gọi người đối diện.'],
  他: ['tā', 'anh ấy, ông ấy', ['亻 (rén) bên trái chỉ người.', '也 (yě) ở bên phải.'], 'Bộ rén gợi người đang được nhắc đến.'],
  们: ['men', 'dấu hiệu số nhiều', ['亻 (rén) bên trái gợi người.', '门 (mén, cửa) bên phải gợi âm men.'], 'Thêm 们 sau đại từ chỉ người để nói về nhiều người, như 我们 và 你们.'],
  字: ['zì', 'chữ', ['宀 (mián) ở trên là mái nhà.', '子 (zǐ) ở dưới là đứa trẻ.'], 'Mẹo nhớ: hình dung đứa trẻ học chữ dưới mái nhà.'],
  话: ['huà', 'lời nói', ['讠 (yán) bên trái là dạng giản thể của 言, chỉ lời nói.', '舌 (shé, lưỡi) ở bên phải.'], 'Bộ yán giúp liên hệ chữ này với lời nói trong 说话 và 电话.'],
  脑: ['nǎo', 'não', ['月 bên trái là dạng của bộ 肉 (ròu, thịt) khi dùng trong tên bộ phận cơ thể.', 'Phần bên phải gồm 亠 ở trên và 凶 ở dưới.'], 'Bộ ròu giúp nhận ra 脑 chỉ một bộ phận cơ thể.'],
  饭: ['fàn', 'cơm, bữa ăn', ['饣 (shí) bên trái là dạng giản thể của 食, chỉ việc ăn uống.', '反 (fǎn) bên phải gợi âm fan.'], 'Nhìn bộ shí để nhớ nghĩa bữa ăn, như trong 米饭.'],
  校: ['xiào', 'trường học', ['木 (mù) bên trái là cây hoặc gỗ.', '交 (jiāo) bên phải là thành phần gợi âm.'], 'Trong 学校, 校 mang nghĩa trường. Có thể học nghĩa này qua từ ghép.'],
  休: ['xiū','nghỉ',['亻 (rén) bên trái: người.', '木 (mù) bên phải: cây.'],'Hình người tựa vào cây giúp nhớ nghĩa nghỉ ngơi.'],
  林: ['lín','rừng',['木 bên trái: cây.', '木 bên phải: thêm một cây.'],'Nhiều cây đứng cạnh nhau tạo thành rừng.'],
  森: ['sēn','rậm rạp',['木 ở trên: cây.', '林 ở dưới gồm hai chữ 木.'],'Ba hình cây gợi rừng mọc dày.'],
  明: ['míng','sáng',['日 bên trái: mặt trời.', '月 bên phải: mặt trăng.'],'Mẹo nhớ: hai nguồn ánh sáng cùng soi.'],
  从: ['cóng','theo',['人 bên trái: một người.', '人 bên phải: người phía trước.'],'Mẹo nhớ: người này bước theo người kia.'],
  岩: ['yán','đá, vách đá',['山 ở trên: núi.', '石 ở dưới: đá.'],'Núi và đá gợi hình vách đá.'],
  尖: ['jiān','nhọn',['小 ở trên: nhỏ.', '大 ở dưới: lớn.'],'Hình thu nhỏ dần từ đáy lên đỉnh giúp nhớ nghĩa nhọn.'],
  众: ['zhòng','đám đông',['人 ở trên: một người.', '从 ở dưới: hai hình người.'],'Ba hình người gợi một đám đông.'],
  吗: ['ma','trợ từ nghi vấn',['口 bên trái: miệng, gợi lời nói.', '马 (mǎ) bên phải: gợi âm.'],'Trong câu hỏi có/không, 吗 đứng cuối câu.'],
  妈: ['mā','mẹ',['女 bên trái: nữ, gợi nghĩa.', '马 (mǎ) bên phải: gợi âm.'],'Phần bên trái gợi người, phần bên phải giúp nhớ âm mā.'],
  河: ['hé','sông',['氵 bên trái: dạng của 水, nước.', '可 (kě) bên phải: thành phần gợi âm cổ.'],'Nước gợi dòng sông.'],
  湖: ['hú','hồ',['氵 bên trái: nước.', '胡 (hú) bên phải: gợi âm.'],'Bộ nước cho biết chữ liên quan đến nước, 胡 cho cách đọc hú.'],
  海: ['hǎi','biển',['氵 bên trái: nước.', '每 (měi) bên phải: thành phần gợi âm cổ.'],'Bộ nước gợi biển.'],
  花: ['huā','hoa',['艹 ở trên: bộ cǎo, gợi cây cỏ.', '化 (huà) ở dưới: gợi âm.'],'Hoa thuộc thực vật, còn 化 giúp nhớ phần âm hua.'],
  草: ['cǎo','cỏ',['艹 ở trên: cây cỏ.', '早 (zǎo) ở dưới: gợi âm.'],'Bộ cǎo cho biết chữ chỉ thực vật.'],
  清: ['qīng','trong, sạch',['氵 bên trái: nước.', '青 (qīng) bên phải: gợi âm.'],'Hình nước trong gợi nghĩa, 青 cho âm qīng.'],
  晴: ['qíng','trời quang',['日 bên trái: mặt trời.', '青 (qīng) bên phải: gợi âm.'],'Trời có nắng gợi nghĩa quang đãng.'],
  请: ['qǐng','mời, xin',['讠 bên trái: dạng giản thể của 言, lời nói.', '青 (qīng) bên phải: gợi âm.'],'Lời mời được nói ra bằng miệng.'],
  情: ['qíng','tình cảm',['忄 bên trái: dạng của 心, trái tim.', '青 (qīng) bên phải: gợi âm.'],'Trái tim gợi cảm xúc.'],
  想: ['xiǎng','nghĩ, nhớ',['相 (xiāng) ở trên: gợi âm, gồm 木 và 目.', '心 ở dưới: tim, gợi hoạt động tâm trí.'],'Bộ xīn giúp liên hệ với suy nghĩ.'],
  问: ['wèn','hỏi',['门 bao ngoài: thành phần gợi âm cổ.', '口 ở trong: miệng, gợi lời nói.'],'Miệng gợi hành động đặt câu hỏi.'],
  闻: ['wén','nghe, ngửi',['门 bao ngoài: thành phần gợi âm.', '耳 bên trong: tai.'],'Tai gợi nghĩa nghe trong 新闻 (tin tức).'],
  语: ['yǔ','ngôn ngữ',['讠 bên trái: lời nói.', '吾 (wú) bên phải: gợi âm cổ.'],'Bộ yán gợi ngôn ngữ và lời nói.'],
  看: ['kàn / kān','nhìn / trông coi',['Phía trên là biến thể của 手 (tay).', '目 ở dưới: mắt.'],'Mẹo nhớ: đưa tay lên trán để nhìn xa.'],
};
const compounds: Record<string,string> = {
  客厅: 'Phòng khách: gian phòng (厅) dùng để tiếp khách (客).', 森林: 'Rừng: nơi có nhiều cây mọc dày.',
  休息: 'Nghỉ ngơi.', 妈妈: 'Mẹ: lặp lại chữ 妈 để gọi mẹ.', 明天: 'Ngày mai.', 新闻: 'Tin tức, những điều mới nghe được.',
  请问: 'Xin hỏi: nói lời xin phép trước khi đặt câu hỏi.', 心情: 'Tâm trạng.', 汉语: 'Tiếng Hán.',
  我们: 'Chúng tôi, chúng ta: 我 là tôi, thêm 们 để chỉ cả nhóm.',
  名字: 'Tên: 名 là tên, 字 là chữ. Cả từ dùng để hỏi hoặc nói tên của một người.',
  电脑: 'Máy tính: 电 là điện, 脑 là bộ não. Có thể nhớ máy tính như một bộ não điện tử.',
  说话: 'Nói chuyện: 说 là nói, 话 là lời nói.',
  打电话: 'Gọi điện thoại: 电话 là điện thoại, 打电话 là thực hiện một cuộc gọi.',
  看见: 'Nhìn thấy: 看 là nhìn, 见 cho biết việc nhìn đã có kết quả.',
  学校: 'Trường học: 学 là học, 校 là trường.',
  同学: 'Bạn học: 同 là cùng, 学 là học. 同学 là người cùng học với mình.',
  米饭: 'Cơm: 米 là gạo, 饭 là cơm hoặc bữa ăn. 米饭 là cơm đã nấu.',
  饭馆: 'Quán ăn: 饭 chỉ bữa ăn, 馆 chỉ cơ sở phục vụ khách.',
};
/** "Nhân (người). …" → "người": the notes leave out the Sino-Vietnamese name. */
const meaningOf = (gloss: string) => /\((.+?)\)/.exec(gloss)?.[1] ?? gloss.split('.')[0];

type Entry = { character: string; note: (typeof notes)[string] } | { character: string; radical: string; gloss: string };

export function lessonComponentNotes(hanzi: string): Entry[] {
  const eligible = new Map(lessonRadicals(hanzi).map(entry => [entry.character, entry]));
  return [...new Set(hanzi)].flatMap<Entry>(character => {
    if (notes[character]) return [{ character, note: notes[character] }];
    const dictionaryEntry = eligible.get(character);
    if (!dictionaryEntry) return [];
    const row = indexed[character as keyof typeof indexed];
    // A lookup radical alone is not evidence for how the modern meaning arose.
    if (!row) return [dictionaryEntry];
    const [sound, meaning, layout, order, semantic, hint, phonetic, reading] = row;
    const locations = layout === '⿰' ? ['bên trái','bên phải'] : layout === '⿱' ? ['ở trên','ở dưới'] : ['bao ngoài','ở trong'];
    const semanticGloss = semantic in radicalGlosses ? meaningOf(radicalGlosses[semantic as keyof typeof radicalGlosses]) : hint;
    const parts = [semantic + ' ' + locations[Number(order)] + ': phần gợi nghĩa (' + semanticGloss + ').',
      phonetic + ' ' + locations[1-Number(order)] + (reading ? ' (' + reading + ')' : '') + ': phần gợi âm.'];
    const characterGloss = glosses[character as keyof typeof glosses] ?? String(meaning);
    const note: (typeof notes)[string] = [String(sound),characterGloss,parts,
      'Dựa vào ' + semantic + ' để nhớ nghĩa và ' + phonetic + ' để nhớ cách đọc.'];
    return [{ character, note }];
  });
}

export function RadicalNotes({ word, entries }: { word: Word; entries: Entry[] }) {
  const synthesis = compounds[word.hanzi];
  const wordGloss = glosses[word.hanzi as keyof typeof glosses] ?? synthesis?.split(/[:.]/)[0] ?? word.english;
  return <section className="radical-notes" id="character-radicals" aria-label="Character radicals" tabIndex={-1}>
    <h2>Character radicals</h2>
    <h3><span lang="zh-Hans">{word.hanzi}</span> · <span lang="zh-Latn-pinyin">{word.pinyin}</span> · {wordGloss}</h3>
    {entries.map(entry => {
      const c = entry.character;
      if (!('note' in entry)) {
        const { radical, gloss } = entry;
        return <p key={c} lang="vi"><strong lang="zh-Hans">{c}</strong> · Bộ tra từ điển: <span lang="zh">{radical}</span> · {meaningOf(gloss)}.</p>;
      }
      const [sound, gloss, parts, explanation] = entry.note;
      return <section key={c} lang="vi"><h4>{c} ({sound} · {gloss})</h4>
        <ul>{parts.map(part => <li key={part}>{part}</li>)}</ul><p>{explanation}</p></section>;
    })}
    {synthesis && <p className="radical-notes__meaning" lang="vi"><strong>Nghĩa của từ</strong> · {synthesis}</p>}
  </section>;
}
