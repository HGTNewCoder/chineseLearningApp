# Handoff — trạng thái dự án và việc cần làm

Cập nhật: 2026-12-24. File này giữ lại context của các phiên làm việc trước, để chuyển sang công cụ khác (Codex, Claude Code…) vẫn làm tiếp được. Quy tắc kỹ thuật và cấu trúc code nằm ở [AGENTS.md](../AGENTS.md).

## 0. Mới nhất (2026-12-24, phiên 8): viết tiếp HSK 3 → 7–9

Người dùng đã duyệt: viết liền từ HSK 3 đến HSK 7–9, xong cấp nào thì kiểm tra, commit và push cấp đó lên remote `hgt`.

- **Đã xong HSK 5:** 11 unit (29–39), 108 bài, 1.579 từ (bổ sung 32 từ còn thiếu so với đề cương), 431 chữ, đủ 70 điểm ngữ pháp (340–409).
- **Đã xong HSK 4:** 9 unit, 73 bài, 990 từ (bổ sung 18 từ còn thiếu so với đề cương), 441 chữ.
- **Đã xong HSK 3:** 6 unit, 48 bài, 491 từ, 284 chữ. Chi tiết ở `docs/research/chinese-curriculum.md`.
- **Dữ liệu tải theo unit:** app chỉ mang theo mục lục, mỗi unit là một file trong `public/course/` do `npm run course` tạo ra.
- **Tiếp theo:** HSK 6, 7–9. Đề cương chính thức có thêm từ mà app còn thiếu (khoảng 93 và 686 từ), nên bổ sung vào `MISSING` khi viết từng cấp.
- **Tên bộ và chữ thành phần ghi bằng pinyin** ("Bộ xīn", "Chữ nǐ"), theo yêu cầu người dùng; không dùng tên Hán Việt như "Bộ Tâm". Cách đọc nằm ở `src/lib/partNames.ts`. Trang Radicals vẫn giữ tên Hán Việt.
- **Dạy bộ thủ bằng hình trong Lessons:** 59 bộ, đủ các bộ vẽ được hình của HSK 1, mỗi bộ đứng ngay trước từ đầu tiên có nó. Người dùng đã duyệt kiểu này: không mô tả hình, không biến hình, không giải thích nét; slide dạng khác chỉ dành cho bộ đổi hẳn hình (人 → 亻). Các bộ trừu tượng (一, 厶, 冖, 彡…) không có thẻ. Bộ mới của HSK 2 trở lên (足, 衣, 车, 立…) chưa làm.
- **Chưa có người bản ngữ soát** nội dung.

## 0.0d Phiên 7 (2026-12-24): roadmap dọc và khoá HSK 2

Đã commit và push lên remote `hgt`. Người dùng đã duyệt nội dung và kiểu phân tích chữ của HSK 1, dặn giữ nguyên cách làm đó.

- **Lessons dạng roadmap dọc** cho cả hai ngôn ngữ (`src/components/Roadmap.tsx`, `src/lib/roadmap.ts`), thay lưới thẻ. Unit là mốc, bài là nút tròn trên một đường uốn; có tab cấp độ và nút nhảy tới bài tiếp theo. Không khoá bài, không điểm hay cấp bậc.
- **Khoá HSK 2:** 6 unit, 30 bài, 197 từ (`unit8.ts`, `unit10.ts`, `unit12.ts`), thêm phân tích cho 123 chữ mới.
- **Đối chiếu đề cương chính thức:** HSK 1 thêm 6 từ còn thiếu (đủ 300); sửa nghĩa tiếng Anh của 45 từ HSK 2.
- **Chưa có người bản ngữ hay người rành chữ Hán soát** câu ví dụ và lời giải thích.
- **Roadmap Vạn Lý Trường Thành:** Lessons tiếng Trung (HSK 1 và 2) vẽ con đường thành tường thành nhìn từ trên cao (`GreatWall.tsx`). Người dùng đã yêu cầu bỏ background núi rừng, đừng thêm lại. Tiếng Hàn giữ con đường cũ.
- **Tiếp theo:** HSK 3 (khoảng 45 bài) hoặc tiếng Hàn Phần 2, chờ người dùng chọn.

## 0.0c Phiên 6 (2026-12-23): Lessons tiếng Trung dạy từng từ bằng hoạt ảnh

Đã commit và push lên remote `hgt` (cùng với phần của phiên 5 bên dưới).

- **Người dùng yêu cầu:** bỏ trang danh sách "New words", dạy từng từ một và phân tích chữ như video; hội thoại đưa ra cuối, tô đỏ từ mới kèm nghĩa; quiz giữ nguyên. Chưa cập nhật theo đề cương HSK 3.0 gốc.
- **Flow mới (chỉ tiếng Trung):** mở bài → từng từ → ngữ pháp → quiz → hội thoại → xong. Tiếng Hàn giữ flow cũ.
- **Phần gợi âm** chỉ nói một câu: là phần gợi âm, đọc thế nào. Mẹo nhớ tự nghĩ ra phải ghi "Mẹo nhớ". Chữ không phân tích được thì chỉ viết và đọc.
- **Người dùng đã duyệt mẫu** (Unit 2 bài 1 và 休息), nên đã viết đủ: 248 chữ trong `src/data/chinese/characters.ts` (159 chữ tách thành phần, còn lại chỉ viết nét, có câu gợi hình nếu là chữ tượng hình) và nghĩa tiếng Việt của 294 từ trong `words.ts`.
- **Slide đầu của mỗi chữ** có ngay pinyin và nghĩa; từ một chữ không còn slide cuối lặp lại. Đã bỏ hết âm Hán Việt theo yêu cầu người dùng, đừng thêm lại.
- **Chưa có người rành chữ Hán soát** các lời giải thích.
- **Tiếp theo:** HSK 2 (cần viết bài, từ và phân tích chữ), hoặc đối chiếu đề cương HSK 3.0 gốc. Chờ người dùng chọn.

## 0.0b Phiên 5 (2026-12-22): HSK 3.0, khoá HSK 1, từ vựng TOPIK

Đã commit và push lên remote `hgt` cùng phiên 6.

- **Tiếng Hàn:**
  - Phiên âm tách theo âm tiết ở mọi nơi (`an nyeong ha se yo`).
  - Tab **Vocabulary**: bảng chữ Hangul, rồi 11.064 từ chia TOPIK 1–6. Nguồn là từ điển krdict (CC BY-SA 2.0 KR, đã ghi ở About); cách chia 6 cấp là ước lượng, không phải danh sách chính thức. Bỏ tab Chart.
  - **Flashcards** như bên tiếng Trung, có bộ thẻ tự tạo.
- **Tiếng Trung:**
  - Từ vựng theo HSK 3.0: 10.057 từ, 1.009 bài, thêm HSK 7–9. Thẻ của từ đã học được giữ nguyên, kể cả 189 từ bị loại.
  - **Lessons:** khoá HSK 1 gồm 7 unit, 40 bài, nội dung tự viết. Nghiên cứu và khung HSK 2–6 ở `docs/research/chinese-curriculum.md`.
  - Thẻ của khoá học dùng id `zh:…`, ôn ở `/zh/review`, tách khỏi hàng ôn viết chữ.
- **Tiếp theo:** người dùng soát chất lượng HSK 1 trước khi viết HSK 2. Tiếng Hàn Phần 2 (A2) làm sau.

## 0.0a Phiên 4 (2026-12-22): khoá tiếng Hàn sơ cấp, Phần 1

- **Đã push** 3 commit lên https://github.com/HGTNewCoder/chineseLearningApp (remote `hgt`; `origin` vẫn là repo gốc FilPTNK). Phần việc dưới đây đã commit và push.
- **Nghiên cứu giáo trình:** `docs/research/korean-curriculum.md` (Mirinae Lv.1–2, Sejong, KIIP, TTMIK, TOPIK I). Người dùng đã duyệt và chọn làm Phần 1 trước.
- **Phần 1 (A1):** 6 unit × 6 bài, bài thứ 6 mỗi unit là bài ôn. Tổng 305 từ.
  - Dữ liệu ở `src/data/korean/unit1–6.ts`. Giải thích ngữ pháp bằng tiếng Anh, gom bài theo chủ đề (hai lựa chọn mặc định, người dùng không phản đối).
  - Mỗi bài: mục tiêu → hội thoại (ẩn/hiện tiếng Anh) → từ mới → ngữ pháp (bảng quy tắc, ví dụ) → quiz → xong.
  - Dạng câu hỏi mới: nghĩa của từ, điền chỗ trống, chọn dạng chia đúng, xếp câu, chọn câu đúng nghĩa, nghe câu.
  - `src/lib/koreanGrammar.ts` tự chia động từ và tạo đáp án sai, có test cho các nhóm bất quy tắc.
  - Xong bài thì từ mới và thẻ mẫu câu `ko:lesson:<slug>` vào hàng ôn tập.
- **Chưa làm:** Phần 2 (A2), phác thảo ở mục 4 của file nghiên cứu.

## 0.0 Phiên 3 (2026-12-22)

- **Tiếng Trung:** các bài HSK (500 bài, 4.991 từ) chuyển từ Lessons sang **Vocabulary**: `/zh/vocabulary` và `/zh/vocabulary/:lessonId`.
  - Danh sách từ tìm kiếm được của phiên 2 đã bỏ.
  - **Lessons** (`/zh/lessons`) tạm là trang trống, có nút dẫn sang Vocabulary.
  - Link cũ `/zh/lessons/:id` và `/lessons` tự chuyển sang Vocabulary.
- **Tiếng Hàn, sửa lại ý "thêm nét":** chỉ nối hai chữ khi âm cũng liên quan:
  - ㅏ→ㅑ (thêm y), ㄱ→ㅋ (thêm hơi), ㄱ→ㄲ (căng), ㅗ+ㅏ→ㅘ.
  - Bỏ các cặp chỉ giống hình mà khác âm: ㅣ→ㅏ, ㅡ→ㅗ, ㄴ→ㄷ, ㅁ→ㅂ, ㅅ→ㅈ, ㅇ→ㅎ. Người dùng nói rõ đây là hiểu sai ý.
  - Các chữ này giờ được vẽ theo thứ tự nét, không có chữ gốc đi kèm. Có test chặn việc nối lại các cặp này.

## 0.1 Phiên 2 (2026-12-21): giáo trình Hangul mới, âm thanh, tiếng Trung theo style B

- **Âm thanh đúng/sai:** `src/lib/sfx.ts` (Web Audio, dưới 300ms, không cần file). Có thể tắt ở Settings → Sound effects (key `hanzi-trainer:sfx`, lưu theo thiết bị).
- **Giáo trình Hangul làm lại theo Mirinae** (xem `docs/research/mirinae-curriculum.md`). Có 13 bài; phần ngữ pháp người dùng bảo tạm bỏ qua.
  - Mã thẻ ôn tập giữ nguyên, nên tiến độ cũ vẫn còn.
  - Tiến độ mỗi bài giờ đếm từ thẻ ôn tập.
  - Slug cũ (`vowels`, `consonants`…) vẫn mở đúng bài.
- **Chữ hình thành bằng cách thêm nét:** `src/lib/jamo.ts` (nét SVG vẽ tay cho 40 chữ) và `LetterBuild.tsx` (hoạt hình stroke-dashoffset, nút "Watch again", đứng yên khi giảm chuyển động).
- **Câu hỏi ghép từ:** mỗi bài có 3 câu "Build the word", ghép từ các ô âm tiết.
- **Tiếng Trung:**
  - **Bỏ hẳn Skills:** trang, bài gõ pinyin và test liên quan. `/zh/skills` chuyển về `/zh`.
  - **Thêm trang Vocabulary** (`/zh/vocabulary`): danh sách mọi từ HSK, tìm kiếm, lọc All/Learned/Due/New, và nút ôn bằng cách viết (`/zh/practice`) hoặc nghe. Practice không còn trên thanh điều hướng.
  - **Thanh điều hướng:** Home, Lessons, Vocabulary, Flashcards, Radicals.
- **Style B cho cả hai ngôn ngữ:** thanh dọc bên trái trên desktop, card bo 22px, nút bo 16px, font Inter/Outfit. Tiếng Trung giữ bảng màu ấm. Đã gỡ font DM Sans và Fraunces.
- **Kiểm tra:** typecheck và build OK; Vitest pass hết. Có 2 lỗi e2e đã biết:
  - "explains that sync is off" fail vì máy có `.env.local` thật.
  - "listens to a contextual example during a lesson" lúc pass lúc fail ở bước âm thanh offline. Việc sửa đã được đề xuất thành task riêng.
- **Chưa commit.**

## 0.2 Phiên 1 (2026-12-21): thiết kế lại + thêm tiếng Hàn

Thay cho phong cách tiên hiệp ở mục 2.1. Phần mô tả kỹ thuật đầy đủ nằm ở AGENTS.md (Routes and languages, Design rules).

- **Đổi tên tạm thành "Glyphwise".** Tên nằm ở `src/lib/brand.ts`, `index.html`, `public/manifest.webmanifest`, `README.md`. Người dùng chưa chốt tên, nên đổi được dễ.
- **Bỏ toàn bộ phong cách cổ trang** (mây, hạc, con dấu, font thư pháp, `Celestial.tsx`). Người dùng chọn từ 3 mockup trong `design/mockups/`: nội dung tiếng Trung theo **C (Warm notebook)**, nội dung tiếng Hàn theo **B (Soft mint)**. Ở phiên 2, tiếng Trung chuyển sang bố cục B nhưng giữ màu của C.
- **Đa ngôn ngữ:** route `/zh/...` và `/ko/...`, đường dẫn cũ tự chuyển về `/zh/...`. `/` hiện trang chọn ngôn ngữ ở lần đầu.
- **Khóa đọc Hangul:** 8 chương (đã làm lại thành 13 bài ở phiên 2), quiz đọc và nghe (nghe chỉ hiện khi thiết bị có giọng tiếng Hàn), ôn tập theo SRS, bảng chữ cái. Chưa có phần viết.
- **Lưu tiến độ tiếng Hàn:** dùng id có tiền tố `ko:` trong cùng state, nên không cần migration Supabase. Mục tiêu ngày và streak tính chung cho hai ngôn ngữ.
- **Kiểm tra:**
  - typecheck và build OK; `npm test` 110 test pass; e2e 38 test pass, 1 skip.
  - Test "explains that sync is off" chỉ pass khi build không có `.env.local`. Máy này đã có `.env.local` thật, nên khi chạy e2e cục bộ test đó sẽ fail.
- **Chưa commit.**
- **Việc tồn tại:**
  - Ảnh `.webp` chưa track trong `src/assets/landscapes` không còn được dùng.
  - Trang About vẫn nhắc "AI research terms" dù phần AI roadmap đã bị xoá trước đó.

## 1. Bối cảnh

- Repo được clone từ https://github.com/FilPTNK/chineseLearningApp vào `C:\Users\HP\Desktop\Project\Duolingo`. Remote `origin` vẫn trỏ về repo gốc đó.
- **Mục tiêu của người dùng:**
  1. Thiết kế lại giao diện theo phong cách **tiên hiệp / tu tiên Trung Quốc**, chỉ về mặt hình ảnh: mây mờ, thiên đình, hạc, núi, giấy và mực.
  2. Thêm nút chuyển sáng/tối.
  3. Thêm tài khoản bằng Supabase: email, tên hiển thị, mật khẩu, và đăng nhập bằng Google.
- **Quyết định quan trọng:** người dùng đã **bỏ ý tưởng "cảnh giới tu luyện"**, nên không thêm cơ chế game (cấp bậc, cảnh giới…). Chỉ giữ phong cách thiết kế.

## 2. Những gì đã làm

Tất cả là thay đổi **chưa commit** trên nhánh `master`.

### 2.1 Thiết kế lại theo phong cách tiên hiệp

- **Màu:** toàn bộ token màu trong `src/styles/global.css` được làm lại theo bảng màu truyền thống Trung Hoa. Ví dụ: 枫丹 cho accent, 宝蓝 cho nét vẽ, 苍筤 cho success, 赭石 cho danger, 石青 cho biểu đồ, 秋香 cho viền mây.
- **Font:**
  - Source Serif 4 cho tiêu đề.
  - Ma Shan Zheng (thư pháp) cho con dấu thương hiệu.
  - LXGW WenKai cho chữ Hán.
- **Hình trang trí mới:** file `src/components/Celestial.tsx` gồm:
  - `SkyBackdrop`: nền trời có mây trôi.
  - `HeroScene`: núi, đảo bay, cung điện, hạc, mặt trời hoặc trăng.
  - `CloudDivider`: dải mây phân cách ở footer.
- Đã sửa lại các trang Home, Lessons, Lesson, Flashcards, Settings, Account cho hợp phong cách.
- **Chế độ tập trung:** khi đang viết chữ (`/lessons/:id`, `/practice`, `/flashcards`), nền trời ngừng trôi và mờ đi (`.app.is-focus`).
- **Review và sửa lỗi:**
  - Đã review bằng các skill `han-design` và `xxd-existing-design-audit`.
  - Đã sửa cả 12 vấn đề tìm được: độ tương phản, màu biểu đồ quá chói được đổi sang dải 石青/宝蓝, reduced-motion, kích thước vùng chạm, bố cục mobile…

### 2.2 Nút sáng/tối

- **Logic:** `src/lib/theme.ts` có ba lựa chọn: theo thiết bị, sáng, tối. Lựa chọn lưu ở `localStorage` key `hanzi-trainer:theme`, riêng cho từng thiết bị và không đồng bộ lên cloud.
- **Tránh nháy màu:** một đoạn script trong `index.html` đặt `data-theme` trước khi trang vẽ lần đầu.
- **Hai chỗ đổi theme:**
  - Nút mặt trời/mặt trăng trên thanh top bar.
  - Nhóm "Appearance" trong Settings → Display.
- **Canvas viết chữ:** Hanzi Writer được đổi màu ngay khi đổi theme (`CharacterCanvas.tsx`).
- **Test:** `src/__tests__/theme.test.ts`.

### 2.3 Tài khoản Supabase

- **Đăng ký:** gồm tên hiển thị (tối đa 40 ký tự), email và mật khẩu (tối thiểu 8 ký tự).
- **Đăng nhập:** bằng email và mật khẩu, hoặc nút "Continue with Google" có ở cả tab đăng nhập lẫn đăng ký.
- **Trang tài khoản** khi đã đăng nhập có:
  - Lời chào bằng tên hiển thị.
  - Mục "Display name" để đổi tên.
  - Mục "Password" để đổi mật khẩu.
- **Thông báo lỗi** dễ hiểu cho các trường hợp: Google chưa bật trên Supabase, người dùng huỷ đăng nhập Google, và lỗi Google trả về qua URL.
- **File đã sửa:** `src/sync/SyncProvider.tsx`, `src/pages/Account.tsx`, `src/App.tsx`, `src/styles/global.css`, `src/__tests__/Account.test.tsx`.

### 2.4 Tài liệu

- `docs/supabase-setup.md`: hướng dẫn tiếng Việt, end-to-end, gồm 11 mục: tạo project, SQL đầy đủ chép thẳng vào, Redirect URL, email, SMTP qua Resend, Google OAuth, biến môi trường, checklist kiểm thử, deploy Vercel, xử lý sự cố, bảo mật.
- `README.md`: thêm phần Google sign-in, display name và link tới hướng dẫn trên.
- `AGENTS.md` và file này: để chuyển công cụ mà không mất context.

### 2.5 Kiểm tra lần gần nhất

| Bước kiểm tra | Kết quả |
| --- | --- |
| `npm run typecheck` | OK |
| `npm test` | 75 test, 13 file, đều pass |
| `npm run build` | OK |
| `npm run e2e` | 17 pass, 1 skip (cố ý: test cần màn hình cảm ứng, bỏ qua ở bản desktop) |
| Theme trên trình duyệt | Đã kiểm tra: sáng, tối, Settings, mobile 375px |
| Giao diện đăng nhập/đăng ký | Đã kiểm tra bằng env giả (cấu hình `hanzi-trainer-auth-ui`, cổng 5174) |
| SQL trong `docs/supabase-setup.md` | Đối chiếu bằng script: khớp 100% với `supabase/migrations/` (5 bảng, 5 policy) |

## 3. Việc cần làm tiếp

Xếp theo thứ tự nên làm.

1. **Commit thay đổi.**
   - Hiện chưa có commit nào cho các phần trên: khoảng 18 file đã sửa, cùng các file mới `src/lib/theme.ts`, `src/components/Celestial.tsx`, `src/__tests__/theme.test.ts`, `docs/`, `AGENTS.md`, `CLAUDE.md`.
   - Thư mục `.claude/` chứa `launch.json`. Có thể commit hoặc bỏ qua, tuỳ người dùng.
   - Nên tách thành 2–3 commit: redesign, nút sáng/tối, tài khoản + tài liệu.
2. **Chọn nơi push.**
   - `origin` đang là repo gốc `FilPTNK/chineseLearningApp`, có thể người dùng không có quyền push.
   - Nếu cần, tạo repo hoặc fork của người dùng rồi `git remote set-url origin …`. Phải hỏi người dùng trước khi push.
3. **Tạo project Supabase thật** theo `docs/supabase-setup.md`, rồi điền `.env.local`:
   ```
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable hoặc anon key>
   ```
   Sau đó chạy lại `npm run dev`.
4. **Kiểm thử luồng thật**, vì chưa từng chạy với Supabase thật. Dùng checklist ở mục 8 của `docs/supabase-setup.md`:
   - Đăng ký và nhận email xác nhận.
   - Tên hiển thị được lưu vào `raw_user_meta_data`.
   - Đăng nhập Google và quay về `/account`.
   - Đồng bộ giữa hai trình duyệt.
   - Quên mật khẩu.
   - RLS chặn truy cập ẩn danh.
5. **Cấu hình SMTP riêng** (ví dụ Resend). Bộ gửi mặc định của Supabase chỉ gửi email tới thành viên team của project, nên người dùng thật sẽ không nhận được email xác nhận.
6. **Deploy lên Vercel:**
   - Thêm hai biến `VITE_SUPABASE_*`, rồi bấm **Redeploy**.
   - Thêm domain thật vào Redirect URLs của Supabase, và kiểm tra lại Authorized redirect URI trên Google Cloud.
7. ~~Lỗi cung điện khó thấy ở chế độ tối~~: không còn, vì hero cổ trang đã bị bỏ.
8. **Tuỳ chọn, chỉ làm khi người dùng yêu cầu:**
   - Đồng bộ lựa chọn theme lên tài khoản. Hiện cố ý chỉ lưu theo thiết bị.
   - Thêm nhà cung cấp đăng nhập khác.
   - Dịch giao diện sang tiếng Việt.

## 4. Lưu ý khi làm tiếp

- Đọc [AGENTS.md](../AGENTS.md) trước khi sửa code. Phần quy tắc thiết kế và cơ chế theme ở đó giải thích những chỗ dễ làm hỏng.
- **Không bao giờ** đưa `service_role` key hay secret key vào app hoặc vào git. `.env.local` đã được git ignore.
- **Skill thiết kế** đã cài cho Claude Code ở `C:\Users\HP\.claude\skills\`, gồm `ui-ux-pro-max`, `han-design`, các skill `xxd-*` (màu truyền thống Trung Hoa) và `design`. Codex không đọc được các skill này. Nếu cần dùng, mở file `SKILL.md` trong từng thư mục để làm theo thủ công.
- **Muốn xem giao diện đăng nhập mà chưa có Supabase:** chạy `npx vite --port 5174 --strictPort` với hai biến `VITE_SUPABASE_URL=https://placeholder.supabase.co` và `VITE_SUPABASE_ANON_KEY=placeholder-key-for-ui-preview`.
