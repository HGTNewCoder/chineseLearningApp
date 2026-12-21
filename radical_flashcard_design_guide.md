# Chinese Radical Learning Cards — AI Design Guide V2

> Bản sửa đổi: **glyph overlay on semantic illustration**. Hướng dẫn này thay thế yêu cầu biến nét chữ thành vật thể trong phiên bản trước. Dùng ảnh mẫu Duolingo về 氵 làm tham chiếu chính cho kỹ thuật minh họa, không sao chép thương hiệu hay giao diện.

## 1. Mục tiêu

Tạo thẻ học bộ thủ cho người Việt, giúp liên kết hình dạng chữ Hán chuẩn với ý nghĩa thông qua hình ảnh cụ thể. Chữ Hán phải là một lớp foreground riêng; vật thể minh họa phải là một lớp background riêng, được bố trí khớp với chữ.

**Không được chỉ tô màu, tạo texture, thêm mắt miệng hoặc biến nét chữ thành một nhân vật.** Hình nền phải truyền tải ý nghĩa của vật thể bằng chính các chi tiết hình ảnh của nó, không phụ thuộc vào việc người học đã biết nghĩa của chữ.

## 2. Quy tắc hình minh họa bắt buộc

### 2.1 Hai lớp chồng lên nhau

- **Foreground / Glyph:** ký tự chuẩn, xám than hoặc đen (`#333333` gợi ý), độ tương phản cao, đầy đủ nét, không biến dạng, không dùng hiệu ứng gradient hay texture trên nét chữ. Có thể dùng viền trắng mảnh để tách nét khỏi minh họa nếu cần.
- **Background / Semantic illustration:** hình ảnh có màu của vật thể hoặc hiện tượng mà bộ thủ biểu đạt. Dùng những đường cong, bộ phận và chi tiết đặc trưng để người học nhận ra vật thể. Được thiết kế riêng để khớp với dáng chữ.
- Hai lớp phải **chồng lên nhau tại cùng một vị trí**. Glyph nằm trên cùng và không bị che. Phần minh họa phải còn nhìn thấy rõ xung quanh, giữa hoặc phía sau các nét.
- Không đặt chữ và tranh cạnh nhau. Không dùng ảnh nền ngẫu nhiên rồi dán chữ lên. Không biến chữ thành vật thể bằng cách chỉ đổi màu hoặc uốn nét.
- Căn chỉnh có chủ đích: mỗi nét hoặc nhóm nét nên khớp với hình dáng, hướng chuyển động hoặc cấu trúc của một phần vật thể khi khả thi. Không cưỡng ép nếu bộ thủ trừu tượng; ưu tiên một minh họa nghĩa rõ ràng và cách chồng chữ hợp lý.

### 2.2 Tham chiếu quan trọng: 氵

Trong ảnh tham chiếu của người dùng, ba nét 氵 là các nét tối màu riêng biệt. Những mảng nước xanh, giọt và đường cong nước nằm phía sau, lộ ra quanh các nét tối. Chữ không bị tô xanh và không trở thành nhân vật hoạt hình. Đây là nguyên tắc cần áp dụng cho toàn bộ bộ sưu tập.

Phân biệt 氵 (dạng ba chấm của bộ Thủy) với 水 (chữ Thủy đầy đủ). Không tự ý thay dạng được yêu cầu.

### 2.3 Ba phép thử

1. Tắt lớp minh họa: vẫn còn một glyph chuẩn, có thể dùng để học chữ.
2. Tắt lớp glyph: vẫn còn hình hoặc cụm chi tiết minh họa có thể gợi ra vật thể/ý nghĩa, ví dụ sóng và giọt nước, thân và tán cây. Không bắt buộc thành một silhouette hoàn chỉnh nếu nghĩa vẫn rõ.
3. Bật cả hai lớp: nét chữ trùng khớp một cách tự nhiên với các chi tiết của vật thể, tạo liên tưởng trực quan; không có cảm giác hai hình độc lập đặt cạnh nhau.

Nếu không đạt bất kỳ phép thử nào, phải sửa lại asset. Ưu tiên glyph chính xác và minh họa có nghĩa, không đánh đổi chúng để lấy hình đẹp.

## 3. Ví dụ concept cho AI

Các concept dưới đây là chỉ dẫn thiết kế mới, không phải xác nhận rằng các ảnh Nhân, Khẩu và Mộc đã tạo ở phiên bản trước đạt tiêu chuẩn V2.

| Bộ thủ | Hình minh họa phía sau | Glyph phía trước |
|---|---|---|
| 氵 — Thủy (nước) | Ba cụm giọt/sóng nước xanh lam, đường cong và độ bóng thể hiện nước; ôm theo ba nét | Ba nét tối nguyên bản, tách rõ khỏi nước |
| 水 — Thủy (nước) | Dòng nước chảy ở giữa, các dòng tỏa sang hai bên, giọt và bọt nhỏ | 水 chuẩn, tối màu, khớp với hướng các dòng nước |
| 人 — Nhân (người) | Người đang bước đi, có đầu, thân, hai chân, bàn chân; tạo dáng cho khớp với nét chữ | 人 chuẩn, phủ lên vùng thân và hai chân, không biến người thành chữ màu |
| 口 — Khẩu (miệng) | Một khuôn miệng mở có môi, răng và lưỡi; điều chỉnh góc nhìn và dáng miệng cho khớp đường bao | 口 chuẩn, tối màu, chồng lên viền miệng; răng và lưỡi vẫn nhìn thấy |
| 木 — Mộc (cây) | Cây thật theo phong cách cartoon, thân nâu, cành, tán lá xanh, rễ nếu cần; các bộ phận được bố trí khớp chữ | 木 chuẩn, tối màu, nằm trên thân và các cành/rễ; không dùng thân cây màu nâu thay cho glyph |
| 火 — Hỏa (lửa) | Cụm lửa đỏ cam, ngọn lửa, vùng sáng vàng và những tia lửa nhỏ | 火 chuẩn, tối màu, nằm trên hướng lan của các ngọn lửa |
| 山 — Sơn (núi) | Ba đỉnh núi có sườn, chân núi, màu xanh hoặc xám, tuyết nếu phù hợp | 山 chuẩn, tối màu, khớp với ba đỉnh và đường đáy |
| 日 — Nhật (mặt trời) | Mặt trời vàng cam với vùng sáng, các tia nắng ngắn; bố trí để khớp vùng glyph | 日 chuẩn, tối màu; đúng khung với **một** nét ngang bên trong |

Nhân hóa không bắt buộc. Không thêm khuôn mặt chỉ để biến chữ thành mascot. Không coi những hình minh họa này là bằng chứng từ nguyên hoặc nguồn gốc lịch sử của chữ.

## 4. Bố cục thẻ hoàn chỉnh

```text
┌──────────────────────────────────┐
│          Mộc (cây)               │
│                                  │
│       [木 — glyph tối màu]        │
│       [hình cây phía sau]        │
│      (cùng vị trí, chồng lớp)    │
│                                  │
│ Related words                    │
│ ──────────────────────────────── │
│ 树木  shùmù                      │
│ cây cối                          │
│ ──────────────────────────────── │
│ 森林  sēnlín                      │
│ rừng                             │
└──────────────────────────────────┘
```

- Tiêu đề trên cùng, căn giữa: **Tên Hán Việt (nghĩa tiếng Việt)**. Không có No., strokes, Forms hay metadata khác.
- Ngay bên dưới: một composite minh họa căn giữa (hai lớp cùng vị trí), có khoảng trắng xung quanh.
- Related words: giữ nguyên cấu trúc hiện tại, heading in đậm căn trái, chữ Hán + pinyin cùng dòng, nghĩa tiếng Việt dòng dưới, đường phân cách mảnh. Hai từ mặc định nếu không có dữ liệu khác; không thay đổi danh sách người dùng cung cấp.

## 5. Design system

Các thông số sau là đề xuất triển khai, có thể điều chỉnh cho phù hợp UI gốc; không phải thông số bắt buộc từ ảnh tham chiếu.

| Thành phần | Gợi ý |
|---|---|
| Thẻ | Nền kem sáng `#FCF7EF`, viền `#E8D3B7`, bo góc 16–24 px |
| Chiều rộng | 360–460 px, responsive |
| Padding | 20–24 px |
| Tiêu đề | 24–30 px, đậm, navy `#15203D` |
| Khung minh họa | Vuông, khoảng 180–240 px trên mobile |
| Glyph | Đen/xám than `#333333`, có thể viền trắng mảnh |
| Illustration | Flat/soft vector cartoon, hình khối rõ, màu đặc trưng vật thể, shading nhẹ |
| Heading Related words | 18–20 px, đậm |
| Chữ Hán trong danh sách | 24–28 px, màu `#232323` |
| Pinyin | 16–18 px, xám xanh `#60758B` |
| Nghĩa tiếng Việt | 16–18 px, màu `#232323` |

Font gợi ý: Nunito hoặc font sans-serif hỗ trợ tiếng Việt cho tiêu đề, Noto Sans cho nội dung, Noto Sans SC cho chữ giản thể (font phù hợp khác nếu yêu cầu phồn thể). Dùng glyph chuẩn tham chiếu; kiểm tra riêng các biến thể bộ thủ. Tránh nền phong cảnh phức tạp, ảnh photorealistic, họa tiết dày, trang trí lấn át glyph.

## 6. Dữ liệu đầu vào

- `radical`: ký tự chính xác.
- `sino_vietnamese`: tên Hán Việt.
- `meaning_vi`, `meaning_en`: nghĩa cần dạy.
- `background_concept`: vật thể cụ thể và đặc điểm hình ảnh nhận diện nghĩa.
- `alignment_plan`: cách các bộ phận vật thể khớp với các nét của glyph; không thay đổi glyph.
- `related_words`: chữ Hán, pinyin có dấu thanh, nghĩa tiếng Việt.

Ví dụ từ liên quan: 人 — 伙伴 (huǒbàn, bạn đồng hành), 仙人 (xiānrén, tiên nhân); 口 — 口水 (kǒushuǐ, nước bọt), 口语 (kǒuyǔ, khẩu ngữ); 木 — 树木 (shùmù, cây cối), 森林 (sēnlín, rừng).

## 7. Master prompt — tạo illustration asset

Đây là prompt chính để AI tạo ảnh. Thay các biến trước khi sử dụng; cung cấp ảnh tham chiếu 氵 của người dùng nếu có. Không dùng prompt cũ yêu cầu biến nét chữ thành vật thể.

```text
Create one educational Chinese radical illustration for {{radical}}, meaning {{meaning_en}} ({{meaning_vi}}).

MANDATORY DESIGN: TWO-LAYER GLYPH-OVER-ILLUSTRATION COMPOSITION.

Foreground layer: display the exact standard Chinese glyph {{radical}} as a dark charcoal or black, solid, high-contrast character. Preserve its original stroke count, stroke shapes, orientation, proportions, topology and intersections. Keep every stroke visible. A thin white separation outline is allowed if needed. Never recolor the glyph to match the object, fill it with object textures, or turn its strokes into cartoon body parts.

Background layer: create an actual recognizable colored illustration of {{meaning_en}}, using these semantic details: {{background_concept}}. This is an illustration of the object or phenomenon itself, not a decorated or recolored Chinese character. The illustration must be independently meaningful, even if the foreground glyph is hidden.

Align the illustration with the glyph: {{alignment_plan}}. The background artwork must be directly underneath and spatially fitted to the glyph. Let the colored semantic details remain clearly visible around, between and behind the dark strokes. The glyph must sit on top of the illustration, not next to it. The two layers should feel like one deliberately composed visual mnemonic while remaining visually distinguishable.

Reference principle: for 氵, three dark standard strokes remain intact in the foreground, while curved blue water splashes and droplet shapes sit directly behind them and protrude around their edges. Apply this layering logic to the requested radical, not the literal water motif unless the meaning is water.

Style: simple friendly educational vector-like illustration, rounded forms, clear semantic features, restrained colors, minimal shading. Do not add cartoon faces to glyph strokes as a substitute for semantic illustration. Avoid unnecessary scenery.

Output: one centered square illustration, ideally 1024x1024, with generous safe margins and a transparent outer canvas (plain uniform background only if transparency is unavailable). No card frame, titles, pinyin, vocabulary, labels, watermark or other text. Only the requested foreground glyph is allowed. Do not crop the glyph or the object.

REJECT: a colorful character-shaped mascot; strokes merely painted blue, brown or green; a glyph whose strokes themselves are the entire object; a separate glyph beside an illustration; a randomly pasted glyph over an unrelated background; missing or extra strokes; hidden glyph strokes; distorted characters; backgrounds that do not convey the meaning.
```

## 8. Prompt — tạo thẻ hoàn chỉnh

Dùng toàn bộ yêu cầu ở mục 7, nhưng thay đoạn Output bằng nội dung sau:

```text
Render the approved two-layer glyph-over-illustration composite inside a portrait learning card (approximately 4:5, or enough space for all text). Use a warm off-white background, subtle beige border and rounded corners. Place the centered bold title exactly as {{sino_vietnamese}} ({{meaning_vi}}). Place the centered composite directly below the title. Do not include radical number, stroke count, forms, or additional metadata.

In the lower section, left-align the bold heading "Related words". For each entry in {{related_words}}, place the Chinese word and pinyin on the first line and the Vietnamese definition on the second. Use thin neutral separators. Preserve exact text, Vietnamese accents and pinyin tone marks. Maintain the same layout and visual scale across cards. Leave safe margins and avoid text cropping.
```

Nếu xây dựng ứng dụng, nên dùng riêng asset và render tiêu đề/vocabulary bằng HTML/CSS thay vì sinh chữ bằng AI tạo ảnh.

## 9. Triển khai website: hai lớp thật (khuyến nghị)

Đây là phương án kỹ thuật giúp đảm bảo hình dạng glyph chuẩn; không yêu cầu AI tạo ảnh phải hỗ trợ xuất file nhiều lớp.

1. Chọn glyph chuẩn bằng font CJK hoặc đường path vector đã kiểm tra. Cố định viewBox, baseline và vị trí chữ.
2. Cung cấp glyph đó làm ảnh tham chiếu cho AI, yêu cầu sinh **chỉ lớp minh họa nền** theo concept và alignment plan. Prompt: “Create only the colored semantic background artwork fitted to the supplied glyph template. Do not draw the glyph itself or any text. Retain the same canvas, center, alignment and safe margins.”
3. Kiểm tra nền độc lập. Loại ảnh chỉ có silhouette chữ màu mà thiếu chi tiết nhận diện vật thể.
4. Chồng chính xác glyph bằng SVG/CSS hoặc composite bằng chương trình. Hai lớp dùng cùng tọa độ; giữ aspect ratio. Nếu dùng font, kiểm tra metrics thực tế để tránh lệch vị trí. Lớp glyph luôn ở trên lớp minh họa.
5. Xuất composite PNG/WebP nếu cần một ảnh duy nhất, hoặc giữ hai lớp để có thể bật/tắt khi học. Không giả định ảnh raster là SVG hoặc có alpha thật nếu chưa kiểm tra.

Cấu trúc dữ liệu đề xuất:

```json
{
  "radical": "木",
  "sino_vietnamese": "Mộc",
  "meaning_vi": "cây",
  "meaning_en": "tree",
  "background_concept": "A recognizable tree with a brown trunk, green canopy and branches.",
  "alignment_plan": "Align the trunk with the vertical stroke and branches with the horizontal and diagonal strokes; the dark standard glyph stays in front.",
  "background_asset": "radical_u6728_bg.png",
  "glyph_asset": "radical_u6728_glyph.svg",
  "composite_asset": "radical_u6728.png",
  "related_words": [
    {"hanzi": "树木", "pinyin": "shùmù", "meaning_vi": "cây cối"},
    {"hanzi": "森林", "pinyin": "sēnlín", "meaning_vi": "rừng"}
  ]
}
```

Dùng Unicode code point để đặt tên (人: u4eba, 口: u53e3, 木: u6728, 氵: u6c35). Các tên trên chỉ là ví dụ, không phải asset đã được tạo. Thêm alt text mô tả ký tự và nghĩa.

## 10. Quy trình tạo hàng loạt

1. Kiểm tra glyph, dạng biến thể, nghĩa, tên Hán Việt và từ vựng.
2. Xác định vật thể minh họa cụ thể. Viết riêng `background_concept` và `alignment_plan` cho từng chữ.
3. Dùng một glyph chuẩn và ảnh tham chiếu đã duyệt, giữ nhất quán kích thước và style.
4. Tạo từng asset riêng. Nếu có nhiều biến thể concept, chọn concept đạt cả ba phép thử ở mục 2.3, không chỉ hình đẹp nhất.
5. Kiểm tra foreground với glyph chuẩn; kiểm tra ý nghĩa background; kiểm tra độ khớp và độ rõ ở kích thước mobile.
6. Render card bằng dữ liệu văn bản thật. Kiểm tra pinyin, tiếng Việt, bố cục, file naming và transparency.
7. Nếu AI không có công cụ tạo ảnh, xuất concept và prompt, không tuyên bố đã tạo ảnh.

## 11. Quality gate — bắt buộc

- [ ] Glyph foreground tối màu, chuẩn, đầy đủ nét, không biến dạng hoặc bị che.
- [ ] Background là minh họa vật thể/hiện tượng có chi tiết ngữ nghĩa nhận diện được, không chỉ là chữ tô màu.
- [ ] Glyph và background chồng lớp có chủ đích, khớp với nhau về vị trí và hình dáng.
- [ ] Không có chữ tách riêng cạnh hình; không có mascot chữ Hán thay thế vật thể.
- [ ] Vượt qua cả ba phép thử: glyph-only, illustration-only, composite.
- [ ] Dễ nhận diện ở kích thước mobile, không có chi tiết tạo nét giả.
- [ ] Hình minh họa có màu phù hợp, phong cách nhất quán, không bị cắt.
- [ ] Mỗi bộ thủ có một asset riêng nếu dùng cho app.
- [ ] Card: tiêu đề căn giữa, không metadata dư; Related words giữ đúng cấu trúc và dữ liệu.
- [ ] Không lỗi glyph, tiếng Việt, pinyin, watermark hoặc text thừa.

**Quy tắc loại ngay:** dù đẹp đến đâu, một chữ Hán được tô màu, gắn mặt cười và thêm texture mà không có một lớp minh họa vật thể ở phía sau vẫn không đạt yêu cầu V2.
