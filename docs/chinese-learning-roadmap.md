# Roadmap phát triển Hanzi Trainer cá nhân hóa

Cập nhật ngày 28/11/2026. Đề xuất cho người nói tiếng Việt muốn đạt HSK 6 và dùng tiếng Trung trong công việc AI Researcher hoặc AI Engineer. Trình độ đầu vào sẽ do ứng dụng xác định sơ bộ.

## Đề xuất chính

Nâng cấp trang Home để mỗi lần mở app, người học thấy **một bài nên luyện tiếp và lý do**. Bài đó có thể là ôn chữ đến hạn, luyện điểm yếu qua ngữ liệu mới hoặc làm một nhiệm vụ AI vừa sức. Sau mỗi bài, kết quả phải ảnh hưởng được đến đề xuất tiếp theo. Giá trị của bản đầu nằm ở vòng lặp này, kể cả khi kho bài còn nhỏ.

Ví dụ, nếu kết quả đọc ổn định và bạn nhiều lần bỏ lỡ số liệu khi nghe, ứng dụng đề xuất một đoạn ghi âm cập nhật tiến độ dự án. Bạn trả lời trước khi xem chữ, sau đó thấy câu trong bản chép lời giải thích đáp án. App dùng một đoạn mới để xem bạn có nhận ra loại chi tiết đó hay chưa. Nếu kết quả tốt dần, đề xuất chuyển sang bài dài hơn hoặc sang kỹ năng cần luyện khác.

## Nền tảng hiện có

| Có sẵn | Giá trị có thể xây tiếp |
| --- | --- |
| Home ưu tiên ôn khi có thẻ đến hạn, sau đó dẫn đến lesson đầu tiên chưa hoàn thành. Dashboard hiển thị số từ, mục tiêu, streak và các hộp Leitner. | Dùng vị trí đề xuất hiện tại để người học chọn bài dựa trên mục tiêu, kết quả gần đây và mức độ chắc chắn của dữ liệu. [Home](../src/pages/Home.tsx) |
| 500 bài và 4.991 từ lấy từ HSK 2.0. Dữ liệu từ có chữ, pinyin, nghĩa tiếng Anh và cấp HSK. | Gắn một số từ vào câu, đoạn và tình huống có âm thanh. Bổ sung chú giải tiếng Việt cho chỗ hay nhầm và ánh xạ theo đề cương HSK 3.0 khi có căn cứ. [README](../README.md) · [Kiểu dữ liệu từ](../src/lib/types.ts) · [Pipeline từ vựng](../scripts/build-vocab.mjs) |
| Hanzi Writer chấm thao tác viết chữ. Practice ghi kết quả theo từ và lên lịch Leitner. Flashcards cho nghe từ rời bằng giọng tổng hợp khi trình duyệt hỗ trợ. | Dùng kết quả viết chữ cho ôn chữ. Đo nghe hiểu bằng audio và câu hỏi, đo đọc hiểu bằng văn bản và câu hỏi. Bổ sung sản phẩm nói và viết đoạn ở bước sau. [Ôn Leitner](../src/lib/srs.ts) · [ProgressContext](../src/state/ProgressContext.tsx) · [Flashcards](../src/pages/Flashcards.tsx) |

## Hướng cá nhân hóa

- **Theo năng lực.** Màn hình đầu vào ngắn cho phép chọn mức tự đánh giá hoặc bỏ qua. Dùng câu nghe và đọc ở vài mức độ để chọn bài thử, lưu kết quả riêng cho từng kỹ năng. Tiến độ viết chữ cũ có thể giúp chọn từ ôn. Kỹ năng chưa có dữ liệu hiển thị `Not assessed yet`. Sau vài bài mới ở độ khó tương đương, ứng dụng có thêm căn cứ để cập nhật đề xuất.
- **Theo lỗi cụ thể.** Gắn nhãn ở cấp câu hỏi, chẳng hạn nhận ra số liệu khi nghe, tìm ý chính, hiểu liên từ hoặc dùng từ trong ngữ cảnh. Khi lỗi lặp lại trên nhiều đoạn, đưa một bài có cùng mục tiêu và ngữ liệu khác. Lý do hiện ngay trên Home, ví dụ `You missed key numbers in two recent listening exercises.` Cho người học đổi bài bằng `Try another activity` hoặc chọn độ khó. Kiểm tra phát âm bằng nhiệm vụ yêu cầu phát âm thực tế.
- **Theo tiếng Việt.** Cho bật chú giải tiếng Việt sau khi trả lời, ví dụ 方便联系 là “tiện liên lạc”, và luyện phân biệt âm hoặc thanh theo lỗi quan sát được. Dùng tiếng Việt trong phần học liệu, với nút và điều hướng tiếng Anh theo quy ước của repo. Nghiên cứu trên người Việt đã ghi nhận lỗi về kết hợp từ Hán–Việt và lỗi phát âm biến thanh trong một số tổ hợp. Dùng các kết quả đó để chọn mục cần kiểm tra, rồi dùng bài làm của chính bạn để chọn mục cần luyện. [Lê Thanh Huy, 2026](https://journal.hcmue.edu.vn/index.php/hcmuejos/article/view/5539?lang=en_US) · [Tu, 2023](https://doi.org/10.1515/glochi-2023-0017)
- **Theo mục tiêu nghề.** Kích hoạt `Chinese for AI` với lựa chọn `Research`, `Engineering` hoặc cả hai. Người mới có thể đọc và nói vài câu đơn giản về mô hình hoặc dữ liệu. Khi đủ năng lực, Research luyện đọc tuyên bố benchmark, xác định điều kiện đánh giá và viết ghi chú có nguồn. Engineering luyện đọc hướng dẫn, hỏi làm rõ và viết báo cáo lỗi. Nội dung nên bắt đầu từ khái niệm kỹ thuật người học đã biết để kết quả phản ánh tiếng Trung rõ hơn. [D2L tiếng Trung](https://zh.d2l.ai/) · [Công bố DeepSeek-V3](https://api-docs.deepseek.com/zh-cn/news/news1226/) · [Tài liệu Qwen tiếng Trung](https://qwen.readthedocs.io/zh-cn/stable/getting_started/quickstart.html)

### Quy tắc đề xuất cho bản đầu

1. Khi thiếu dữ liệu, mời làm bài sàng lọc hoặc một bài thử theo mức tự chọn. Hiển thị bài ôn chữ đến hạn khi có.
2. Khi có kết quả từ ít nhất hai ngữ liệu độc lập ở cùng kỹ năng và độ khó tương đương, ưu tiên mục dễ sai lặp lại. Đưa bài có ngữ liệu mới và một lý do dễ hiểu.
3. Giữ ôn chữ đến hạn trong luồng như một lựa chọn rõ ràng. Khi chưa có điểm yếu đủ căn cứ, đề xuất bài kế tiếp ở độ khó hiện tại hoặc một bài AI phù hợp với mục tiêu.
4. Sau bài học có hỗ trợ, kiểm tra lại bằng câu mới trước khi nâng độ khó. Dùng bài tập đã có gợi ý và kết quả làm lần đầu như hai tín hiệu khác nhau.

Đây là các quy tắc để thử nghiệm sản phẩm. Nghiên cứu về tự nhớ và ôn cách quãng hỗ trợ việc yêu cầu người học trả lời trước khi xem đáp án và gặp lại kiến thức sau một thời gian. Duolingo mô tả cách dùng kết quả từng bài để chọn nội dung phù hợp. Du Chinese tích hợp audio người bản ngữ và tra cứu ngay trong bài đọc. Với kho nhỏ của Hanzi Trainer, quy tắc minh bạch cho phép kiểm thử trực tiếp cách chọn bài. [Karpicke & Roediger](https://doi.org/10.1126/science.1152408) · [Cepeda và cộng sự](https://digitalcommons.usf.edu/psy_facpub/1766/) · [Duolingo](https://blog.duolingo.com/learning-how-to-help-you-learn-introducing-birdbrain/) · [Du Chinese](https://duchinese.net/blog/2021/04/14/welcome-to-du-chinese/)

## Các bản phát hành theo thứ tự ưu tiên

| Mốc | Tính năng | Dấu hiệu có thể chuyển tiếp |
| --- | --- | --- |
| **1. MVP — Practice next** | Home có lựa chọn mục tiêu, bài nghe và đọc đầu vào ngắn, một đề xuất có lý do, bài phù hợp và kết quả cập nhật. Làm một gói nhỏ có bài phổ thông, bài mới để kiểm tra lại, và một bài AI mẫu. Tái sử dụng Practice và màn viết chữ. | Hồ sơ đọc tốt, nghe yếu nhận bài khác hồ sơ nghe tốt, đọc yếu. Bỏ qua sàng lọc vẫn luyện được. Làm bài, tải lại trang hoặc quay lại sau vẫn thấy đúng tiến độ và đề xuất trong hồ sơ của mình. |
| **2. Lộ trình HSK 3.0** | Bổ sung nội dung phân cấp và bản đồ chủ đề, nhiệm vụ, từ, chữ, ngữ pháp theo đề cương. Mở rộng luyện nhóm câu nghe/đọc, có giải thích đáp án, bài mới để đo lại và chế độ có thời gian. Gắn phiên bản đề thi vào từng bộ câu hỏi. | Có thể thấy khoảng trống theo kỹ năng và cấp ở phần đã phủ nội dung. Bộ đề đúng phiên bản và từng câu có nguồn, đáp án được duyệt. |
| **3. Viết đoạn, khẩu ngữ và mô phỏng HSK 6** | Thêm hai dạng bài viết trong đề mẫu mới, bộ hẹn giờ, lưu bản nháp, tiêu chí tự chấm, bản mẫu và so sánh bản sửa. Thêm nghe rồi kể lại, nhìn hình nói và trả lời câu hỏi. Bản đầu ghi âm để nghe lại và tự chấm theo tiêu chí. | Người học có thể xem lại bài trước/sau sửa, lý do bị thiếu ý và bằng chứng đạt yêu cầu. Chỉ gọi một phiên là mô phỏng đầy đủ khi có đủ dạng và thời lượng của cả phiên. |
| **4. Nhiệm vụ AI theo vai trò** | Đưa bài AI mẫu thành nhóm nhiệm vụ theo mục tiêu nghề. Research luyện tóm tắt báo cáo và đặt câu hỏi về số liệu. Engineering luyện đọc docs, viết hướng dẫn, cập nhật tiến độ và giải thích sự cố. Liên kết sản phẩm viết hoặc ghi âm với nguồn đã dùng. | Cùng một đoạn nguồn có nhiệm vụ phù hợp độ khó và vai trò. Phản hồi giúp sửa ngôn ngữ, còn số liệu hoặc yêu cầu kỹ thuật có thể đối chiếu với tài liệu gốc. |

CTI công bố mốc mở thi HSK 3.0 toàn cầu ngày 13/12/2026. Trang cấp 6 ghi 40 câu nghe, 40 câu đọc và hai bài viết. Đề mẫu CLEC nêu hai bài là văn bản thực dụng và bài nêu quan điểm. Khẩu ngữ cấp 6 có cấu trúc riêng. Dùng những nguồn này làm đặc tả cho chế độ luyện thi, và kiểm tra phiên bản áp dụng tại điểm thi khi người học có kỳ mục tiêu. [Thông báo CTI](https://old.chinesetest.cn/gonewcontent.do?flag=kdnew&id=51336883) · [Đề cương](https://www.chinesetest.cn/syllabus) · [Cấu trúc HSK 6](https://www.chinesetest.cn/HSK/6) · [Đề mẫu viết](https://www.confuciobarcelona.cat/sites/default/files/2026-09/hsk30_hsk6.pdf) · [Cấu trúc khẩu ngữ](https://www.chinesetest.cn/HSKK/4)

## Một bài MVP cụ thể

**`Model evaluation update`.** Đoạn nghe tự biên soạn về một thử nghiệm giả định.

1. Nghe `准确率从百分之八十提高到了百分之八十五。下一步，我们会用新的数据再测试一次。` rồi trả lời `准确率最后达到了多少？` Chọn 80%, 85% hoặc 90%.
2. Sau khi nộp, thấy đáp án **85%** và chú giải `从……提高到……` nghĩa là “tăng từ … lên …”. Nếu `提高` cần ôn, mở bài viết chữ cho từ này từ nút gợi ý.
3. Lần đo lại dùng một bản ghi khác cùng độ khó với số liệu mới. Home giải thích vì sao đề xuất tiếp tục luyện nghe số liệu, chuyển dạng bài hoặc thử thêm để có đủ căn cứ.

Bắt đầu với hai độ khó gần nhau, chọn theo kết quả sàng lọc khi thử với bạn. Mỗi độ khó có một đoạn sàng lọc, một đoạn luyện và hai đoạn kiểm tra lại cho từng kỹ năng nghe và đọc. Tổng cộng 16 đoạn ngắn, cộng một bài AI mẫu. Các câu kiểm tra nghe và đọc dùng ngữ liệu độc lập với đáp án đã xem. Khi gói chưa có bài khớp với trình độ, cho phép chọn bài có sẵn và thể hiện rõ phạm vi đánh giá.

## Dữ liệu, chất lượng và cách đo MVP

- **Nội dung.** Mỗi bài cần mã ổn định, phiên bản, kỹ năng, độ khó, mục tiêu, tình huống, đáp án, giải thích và nguồn. Bài nghe cần audio có quyền sử dụng và bản chép lời khớp. Bài kiểm tra lại cần câu mới cùng mục tiêu. Với đề thi và tài liệu AI, dẫn nguồn gốc và tự biên soạn bài luyện nếu quyền tái sử dụng chưa rõ.
- **Tiến độ.** Lưu mục tiêu học và lượt làm theo `itemId`, phiên bản, kết quả lần đầu, việc đã dùng gợi ý và thời điểm. Dùng ID từ hiện có để nối lại dữ liệu SRS và bộ thẻ. Lưu bằng chứng nghe/đọc theo bài và kỹ năng ngay trên thiết bị, theo đúng khách hoặc tài khoản. Thử tải lại, đăng xuất, đổi tài khoản và reset từ dữ liệu cũ. Nếu cần đồng bộ, bổ sung mô hình có khóa theo bài và quy tắc gộp phù hợp. Bảng thẻ đang dùng khóa theo tài khoản và từ. [Lưu trữ hiện tại](../src/lib/storage.ts) · [Đồng bộ](../src/sync/SyncProvider.tsx) · [Schema thẻ](../supabase/migrations/20261101000000_progress.sql)
- **Offline.** Cache gói bài và audio phiên bản nhỏ theo nhu cầu. Nếu audio chưa tải khi mất mạng, gợi ý một bài đọc hoặc ôn chữ có sẵn. Kiểm thử khả năng mở lại gói đã lưu và tiếp tục làm bài khi ngắt mạng. [Service worker](../public/sw.js)
- **Đo việc học.** Với một hồ sơ thử nghiệm, chọn một kỹ năng yếu, lưu kết quả lần đầu và đo lại trên ít nhất hai đoạn mới có độ khó tương đương. Theo dõi số câu đúng trên tổng số câu, việc dùng gợi ý và nhóm lỗi còn lặp. Quan sát người học có hiểu lý do đề xuất và có làm được bài được gợi ý hay không. Mẫu nhỏ phục vụ quyết định về nội dung và cách gợi ý.
- **Chi phí chính.** Audio, phân độ khó và đáp án giải thích cần người duyệt. Chấm nói và viết cần tiêu chí cùng bài mẫu đối chiếu để phản hồi nhất quán. Thử lặp lại quy trình biên soạn với một gói nhỏ trước khi mở rộng đủ cấp. Chatbot hội thoại, chấm tự động và thay thuật toán SRS phù hợp để cân nhắc sau khi gói bài và vòng lặp đề xuất đã vận hành ổn định.

**Hạng mục đầu tiên mình chọn** là nâng Home với `Practice next`, làm một bộ câu nghe/đọc có đáp án và gắn một bài AI mẫu. Bản thử phải chứng minh được rằng hai kiểu sai khác nhau dẫn đến hai bài luyện khác nhau.
