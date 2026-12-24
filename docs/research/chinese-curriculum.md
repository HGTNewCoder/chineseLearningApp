# Giáo trình tiếng Trung theo HSK 3.0

Cập nhật: 2026-12-24 (đã đối chiếu từ HSK 1–2 với đề cương chính thức). File này giải thích vì sao phần **Lessons** tiếng Trung được sắp xếp như hiện tại, và khung cho các cấp sau. Chỉ lấy cấu trúc và thứ tự từ các giáo trình; hội thoại, câu ví dụ và bài tập trong app đều tự viết.

## 1. HSK 3.0 có gì mới

- Đề cương được công bố ngày 15/11/2025, áp dụng từ tháng 7/2026. Kỳ thi HSK 2.0 cuối cùng là 7/11/2026; kỳ thi HSK 3.0 cấp 1–6 chính thức đầu tiên là 13/12/2026.
- Có 9 cấp: 1–6 thi riêng từng cấp, 7–9 thi chung một bài.

| Cấp | Từ (cộng dồn) | Chữ nhận biết (cộng dồn) | Số từ trong app (riêng cấp đó) |
| --- | --- | --- | --- |
| HSK 1 | 300 | 246 | 300 |
| HSK 2 | 500 | 371 | 197 |
| HSK 3 | 1.000 | 655 | 491 |
| HSK 4 | 2.000 | 1.096 | 990 |
| HSK 5 | 3.600 | 1.527 | 1.579 |
| HSK 6 | 5.400 | 1.940 | 1.684 |
| HSK 7–9 | 11.000 | 3.088 | 4.876 |

- **HSK 1–2 đã đối chiếu từng từ** với đề cương ở chinesetest.cn (qua bản sao ofou/hsk). HSK 1 đủ 300 từ, sau khi thêm 你好, 一下, 这个, 那个, 哪个, 没事 (`MISSING` trong `scripts/build-vocab.mjs`). HSK 2 đủ, vì bản chính thức có 200 mục nhưng vài mục là nghĩa khác của cùng một từ (ví dụ 点 "gọi món"), app gộp lại còn 197.
- HSK 3, 4 và 5 cũng đã đối chiếu và bổ sung (4, 18 và 32 từ). HSK 6 trở lên còn thiếu khoảng 93 và 686 từ, sẽ thêm khi viết từng cấp.
- **So với danh sách cũ của app (4.991 từ):** 3.154 từ vẫn ở HSK 1–6, 1.648 từ chuyển lên HSK 7–9, 189 từ không còn trong danh sách, và 2.027 từ mới vào HSK 1–6. App giữ thẻ ôn tập của mọi từ đã học, kể cả 189 từ bị loại (nhóm "Earlier HSK").
- **Viết tay:** trong bản sao đề cương, HSK 1 không có chữ phải viết; HSK 1–2 dùng chung danh sách 100 chữ.
- **Ngữ pháp:** đề cương có 70 điểm ở HSK 1 và 78 điểm ở HSK 2. Khoá HSK 2 dựng theo danh sách này, nhưng chưa có bảng đánh dấu từng điểm.

## 2. So sánh các giáo trình

| Giáo trình | Cấu trúc | Điều app học theo |
| --- | --- | --- |
| HSK Standard Course 1 | 15 bài. Bài 1–2 chỉ có phát âm và câu chào; bài 3–15 mỗi bài một chủ đề, 10–15 từ, 3–4 điểm ngữ pháp | Phát âm và thanh điệu trước, kèm câu chào dùng được ngay |
| Bản mới cho HSK 3.0 (Quách Phụng Lan, Đường Tự) | 15 bài mỗi cấp ở HSK 1–2 | Bám danh sách từ và ngữ pháp mới |
| Integrated Chinese L1P1 | Chào hỏi, gia đình, ngày giờ, sở thích, thăm bạn, hẹn gặp, học tiếng Trung, đời sống ở trường | Thứ tự chủ đề: người → thời gian → hoạt động |
| Đề cương HSK 1 | 70 điểm ngữ pháp, 5 chủ đề, bài thi khoảng 40 câu nghe và đọc | Danh sách kiểm tra độ phủ |

Các giáo trình đều dạy theo thứ tự gần giống nhau: 是 / 吗 → 的 → 有 và lượng từ → số, ngày, giờ → 想 / 要 → 在 và vị trí → 会 / 能 / 可以 → 了.

## 3. Khoá HSK 1 trong app

7 unit, dạy đủ 300 từ HSK 1, mỗi từ đúng một lần. Mỗi câu ví dụ và hội thoại chỉ dùng từ đã học (test `chineseCourse.test.ts` kiểm tra cả hai điều này).

| Unit | Nội dung | Ngữ pháp chính |
| --- | --- | --- |
| 1. Sounds, tones and numbers | Thanh điệu, phụ âm đầu, vần, biến điệu, số đến 99 | — |
| 2. People and family | Tên, quốc tịch, gia đình, bạn bè | 叫, 是, 吗, 呢, 的, 有 / 没有, lượng từ 个 / 口, 也 / 都 / 和 |
| 3. Age, dates and daily routine | Tuổi, ngày, giờ, một ngày | Câu vị ngữ danh từ, thứ tự lớn → nhỏ, thời gian đứng trước động từ, động từ ly hợp |
| 4. Food and shopping | Ăn uống, mua sắm, giá tiền | 喜欢, V 不 V, 还, 想 / 要, 多少钱, 太…了, 本 / 件 / 只 |
| 5. Places and getting around | Vị trí, đi lại | 在, 上 / 下 / 里, câu tồn tại 有 / 是, 去 + nơi + V, 吧, 坐 / 开车 |
| 6. Skills, work and opinions | Khả năng, việc đang làm, ý kiến | 会 / 能 / 可以, 一下, 正在…呢, 非常 / 真 / 有点儿, 觉得 |
| 7. What happened, and what's next | Việc đã xảy ra, thay đổi, nhờ vả | 了 (hoàn thành và thay đổi), 没有 + V, 给, 对, 不要, 这些 / 有的, 第 |

- **Một bài:** mục tiêu → từng từ một (hoạt ảnh phân tích chữ) → ngữ pháp → quiz → hội thoại (tô đỏ từ mới, ẩn/hiện pinyin và nghĩa). Xong quiz thì từ và mẫu câu vào hàng ôn tập.
- **Dạng câu hỏi:** nghĩa của từ, đọc pinyin, câu hỏi về âm và quy tắc, điền chỗ trống, xếp câu, chọn câu đúng nghĩa, và nghe (khi máy có giọng tiếng Trung).
- **Pinyin ghi thanh gốc** như từ điển. Biến điệu (你好, 不, 一) được dạy riêng ở bài 4.
- **Ôn riêng với viết chữ:** thẻ của khoá học có id `zh:<từ>`, thẻ viết chữ vẫn là `<từ>`. Học xong một bài không làm hàng ôn viết chữ đầy lên.

## 4. Khoá HSK 2 trong app

6 unit (Unit 8–13), 30 bài gồm 6 bài ôn, dạy đủ 197 từ HSK 2, mỗi từ đúng một lần. Cách dạy giống HSK 1.

| Unit | Nội dung | Ngữ pháp chính |
| --- | --- | --- |
| 8. People and what they look like | Tự giới thiệu, họ hàng, màu sắc, quần áo | 位 / 名, 她个子很高, 是…的 (màu), V着, câu tồn tại |
| 9. Hobbies and sport | Sở thích, giỏi hay kém, so sánh, bao lâu một lần | 一起, VV, V得, 比 / 没有…那么 / 最, 每…都, số lần và thời lượng |
| 10. Around town | Hỏi đường, trong toà nhà, khoảng cách, chọn phương tiện | 往, 里面 / 上面, 三楼, 离, 从…到, 还是 |
| 11. Coming, going and helping | Vào ra, lên xuống, nhờ giúp, bảo đừng | Bổ ngữ phương hướng, 让 / 请 / 叫, 帮, 别 / 记得 |
| 12. Study, health and reasons | Thi cử, lý do, đối lập, ngay khi | Bổ ngữ kết quả, 因为…所以, 虽然…但是, 一…就, 地 |
| 13. Trips, meals and celebrations | Trải nghiệm, gọi món, chi tiết chuyến đi, sắp tới | V过, 还是…吧, 是…的, 已经…了, 快要…了, 送 |

### HSK 3 (đã viết)

6 unit, 48 bài, 491 từ (thêm 冰激凌, 电子书, 红绿灯, 检票 còn thiếu so với đề cương), 284 chữ mới. Cả 96 điểm ngữ pháp của đề cương (số 149–244) đều gắn với một bài qua dòng `^`; test báo lỗi nếu sót.

| Unit | Nội dung | Ngữ pháp chính |
| --- | --- | --- |
| 14. People around me | Ngoại hình, nghề nghiệp, cảm xúc, kết hôn | 挺…的, 比…更, 跟…一样, 极了 / 得很, từ ly hợp |
| 15. At home | Nhà mới, dọn dẹp, cho mượn, bị mất | câu tồn hiện, 把, 被, 除了 |
| 16. Food, sport and health | Gọi món, khám bệnh, tập luyện, trả tiền | 又…又, 或者, 应该, 一边, 越来越, 刚 / 刚才 |
| 17. Getting around | Hướng, xe cộ, kế hoạch, mùa | 向, 先…然后, 打算, 从…起, 一会儿…一会儿 |
| 18. Study and work | Lớp học, điều kiện, văn phòng | 遍, 一…也不, 以为 / 其实, 如果, 只要 / 只有, 为了 |
| 19. News, stories and opinions | Kể chuyện, tin tức, ý kiến | 以前 / 以后, 起来 / 下去, 看起来, 不但…而且, 谁都… |

### HSK 4 (đã viết)

9 unit, 73 bài, 990 từ, 441 chữ mới (342 chữ tách được thành phần). Cả 95 điểm ngữ pháp (số 245–339) đều gắn với một bài.

| Unit | Nội dung | Ngữ pháp chính |
| --- | --- | --- |
| 20. Campus life | Học tập, thi cử, thầy cô | 不仅…也, 否则, 由于, 不是…就是 |
| 21. At work | Phỏng vấn, văn phòng, đồng nghiệp | 在…方面, 尽管, 死了, 互相 |
| 22. Money and shopping | Giá cả, trả tiền, đổi trả | 跟…相比, 却, 由, 将, số + tính từ + lượng từ |
| 23. Food and home | Nấu ăn, thuê nhà, hàng xóm | 稍微, 把…V一V, 吃不了, 不如, bị động 让 / 叫 |
| 24. Health and sport | Khám bệnh, tập luyện, thi đấu | 恐怕, 即使…也, 连…都, 不是…而是, 不得不 |
| 25. On the road | Kế hoạch, sân bay, tham quan | 一方面, 既然, 随着, 从来, 不管, 于是, 再也不 |
| 26. People and feelings | Gia đình, tính cách, tình yêu | X是X就是, 不怎么, 使, 难道, câu hỏi tu từ |
| 27. Arts and media | Sân khấu, sách, internet | 甚至, 为了…而, 任何, 此外, 拿…来说 |
| 28. Our world | Thiên nhiên, khoa học, xã hội | 无论, 按照, 是否, 值得, 同时 |

### HSK 5 (đã viết)

11 unit, 108 bài, 1.579 từ, 431 chữ mới (368 chữ tách được thành phần). Cả 70 điểm ngữ pháp (số 340–409) đều gắn với một bài. Mỗi bài khoảng 16 từ, mỗi unit có một bài ôn.

| Unit | Nội dung | Ngữ pháp chính |
| --- | --- | --- |
| 29. Love and family | Bạn cũ, tình yêu, đám cưới, tính cách | 自从, 以来, X什么X, 彼此, A着A着, 似的, 不然, 说A就A |
| 30. Home and daily life | Thuê nhà, việc nhà, an toàn, động vật | 朝, 用不着, 立刻 / 尽快, 曾经 / 始终, 一旦…就, 万一 |
| 31. Food and health | Nấu ăn, khám bệnh, tập luyện | A来A去, 不X白不X, 由…组成, 哪怕…也, 不得, 替, 不得了 |
| 32. Travel, city and nature | Hành trình, thành phố, thiên nhiên | 沿着, 再…也, 有着, 假如, 以及, 因而, 没有…就没有 |
| 33. Shopping and money | Khuyến mãi, ngân hàng, bưu điện | 什么X不X的, 据, 凭, 从…来看, 为的是, 或是…或是 |
| 34. Study and ideas | Thi cử, đọc sách, nghiên cứu | 尽量, 似乎, 依据, 可见, 亲自, 毕竟 / 居然 / 果然, 反而 |
| 35. Work and business | Xin việc, họp, kinh doanh | 把…一V, X来X去都是, X也X不得, 不管怎么说, 没A没B |
| 36. Technology and media | Máy tính, tin tức, số liệu | 得 + cụm động từ, 从而, 据说, 较, V有 |
| 37. Arts, sport and traditions | Nhạc, triển lãm, Tết, thi đấu | 便, 届, 得 + thành ngữ, 里头, 难得 |
| 38. Society, law and ideas | Chính phủ, pháp luật, văn viết | 应当, 针对, 看作, 意味着, 所 |
| 39. Time, manner and change | Thời gian, cách thức, mức độ | 期间, 通常 / 老是, 过于 / 极其, 要不是 |

## 5. Khung cho HSK 6–9 (chưa viết)

| Cấp | Trọng tâm ngữ pháp | Số bài dự kiến |
| --- | --- | --- |
| HSK 6 | 凡是…都, 除非…否则, 就算…也, 以便, 至于, 要么…要么, 所 | khoảng 140 |

Số bài là ước lượng của mình, tính theo 8–12 từ mới mỗi bài. Từ HSK 4 nên chuyển dần từ hội thoại sang đoạn đọc ngắn.

## 6. Nguồn

- Đề cương chính thức: [chinesetest.cn](https://www.chinesetest.cn/syllabus), đọc qua bản sao [ofou/hsk](https://github.com/ofou/hsk) (từ, chữ, ngữ pháp)
- HSK 3.0: [CLI: The New HSK](https://studycli.org/hsk/the-new-hsk/), [CLI: HSK levels](https://studycli.org/hsk/hsk-levels/), [HSK Lord](https://hsklord.com/blog/hsk-3-0-changes-2026), [That's Mandarin](https://thatsmandarin.com/hsk/hsk-level-1-vocabulary-changes-2026/)
- Ngữ pháp HSK 1: [Mandarin Temple](https://mandarintemple.com/chinese-grammar/hsk-1/)
- Từ vựng: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary)
- Giáo trình: bài giới thiệu HSK Standard Course trên purpleculture.net; đề cương môn học dùng Integrated Chinese của Đại học Nottingham.

Danh sách từ, chữ và ngữ pháp lấy từ đề cương; phần còn lại chủ yếu là nguồn thứ cấp. Chưa xem được mục lục bản giáo trình mới.
