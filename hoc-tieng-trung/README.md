# Học tiếng Trung 6 tháng

Web app (PWA, chạy offline) cho lộ trình 6 tháng từ con số 0: **HSK 3.0 cấp 1–3 (1.000 từ)** và giao tiếp trong công việc, du lịch, đời sống, kết bạn. Mỗi ngày học 60–90 phút.

## Có gì trong app

| Phần | Nội dung |
|---|---|
| Hôm nay | Nhiệm vụ của ngày, theo đúng tuần trong lộ trình. Hiển thị chuỗi ngày học, số phút, số từ, cảnh báo khi bỏ học hoặc chậm lộ trình |
| Lộ trình | 26 tuần chia 5 giai đoạn. Mốc kiểm tra tháng ở các tuần 4, 9, 13, 17, 22, 26 |
| Từ vựng | 978 từ HSK 3.0 cấp 1–3, mỗi từ có pinyin tô màu theo thanh, âm Hán Việt, nghĩa tiếng Việt, câu ví dụ, nút nghe và xem thứ tự nét |
| Ôn tập | Flashcard lặp lại ngắt quãng với 4 mức đánh giá, 3 kiểu thẻ: đọc chữ, nhớ lại từ nghĩa, chỉ nghe |
| Ngữ pháp | 72 điểm ngữ pháp, giải thích bằng tiếng Việt, có phần lỗi người Việt hay mắc và bài tập |
| Hội thoại | 28 tình huống. Mỗi bài có 3 chế độ: đọc–nghe, nhại theo (shadowing), đóng vai |
| Phát âm | Thanh điệu, thanh mẫu, vận mẫu, biến điệu, các cặp âm người Việt hay nhầm, bài luyện nghe thanh điệu |
| Kiểm tra | Kiểm tra tuần, kiểm tra phát âm, kiểm tra mốc tháng, thi thử cuối khóa. Cần đạt 80% |
| Kỷ luật | Bản cam kết, chuỗi ngày học, quy tắc "không bỏ 2 ngày liên tiếp", ngày tối thiểu, tự đánh giá tuần, lịch nhắc (.ics), bản đồ 182 ngày |

## Nhịp học mỗi tuần

- **Ngày 1–6**: ôn flashcard → học từ mới → ngữ pháp → nghe và nhại theo hội thoại → luyện nói. Tuần 1–3 có thêm 20 phút phát âm mỗi ngày.
- **Ngày 7**: ôn flashcard → kiểm tra tuần → tự đánh giá → sao lưu tiến độ.
- **Ngày bận**: làm "ngày tối thiểu" (ôn hết flashcard và học đủ 15 phút) để giữ chuỗi.

## Triển khai lên Netlify

1. Đưa thư mục này vào một repo riêng (ví dụ `hoc-tieng-trung`).
2. Trên Netlify chọn **Add new site → Import an existing project**, rồi chọn repo đó. Không cần lệnh build, thư mục publish là `.`.
3. Mở link Netlify trên iPhone bằng **Safari → Chia sẻ → Thêm vào MH chính**.

Nếu chỉ muốn chạy thử trên máy: `python3 -m http.server` trong thư mục này, rồi mở `http://localhost:8000`.

## Lưu ý quan trọng

- **Tiến độ nằm trên từng máy.** Muốn chuyển giữa điện thoại và laptop, vào *Tiến độ → Xuất/chia sẻ file* rồi *Nhập file* ở máy kia. Nên chọn một máy chính để học hằng ngày.
- **Trên iPhone, hãy cài app lên màn hình chính.** Safari có thể xóa dữ liệu của trang web không được mở trong 7 ngày. App đã cài lên màn hình chính được giữ dữ liệu ổn định hơn. Mỗi ngày thứ 7 đều có nhiệm vụ sao lưu.
- **Giọng đọc là giọng máy có sẵn trên thiết bị.** Trên iPhone, vào *Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung* để tải giọng tốt hơn.
- **Máy chấm nói chỉ kiểm tra đúng chữ.** Nó không chấm chính xác thanh điệu, nên vẫn cần ghi âm và tự so với câu mẫu. Từ tháng 3, nên có ít nhất 1 buổi mỗi tuần nói chuyện với người thật.
- **Lịch thi HSK 3.0 có thể thay đổi.** Theo các nguồn hiện có, kỳ thi cấp 1–6 theo chuẩn mới áp dụng từ 13/12/2026. Hãy kiểm tra lại trên chinesetest.cn trước khi đăng ký.

## Nguồn dữ liệu

- Danh sách từ, cấp độ, từ loại: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT). Dùng bộ từ theo đề cương HSK 2025: 300/500/1.000 từ cộng dồn cho cấp 1/2/3.
- Âm Hán Việt: [hanviet-pinyin-words](https://github.com/ph0ngp/hanviet-pinyin-words) (MIT).
- Nghĩa tiếng Việt, câu ví dụ, ngữ pháp, hội thoại, lộ trình: biên soạn riêng cho app. Phần nghĩa có tham khảo [CVDICT](https://github.com/ph0ngp/CVDICT) (CC BY-SA 4.0).
- Pinyin của câu ví dụ được sinh bằng pypinyin + jieba, sau đó rà soát và sửa thủ công các chữ đa âm và biến điệu 一/不.
- Thứ tự nét: [Hanzi Writer](https://hanziwriter.org) (MIT), tải từ CDN khi dùng.

Ngữ pháp và hội thoại bám theo các điểm trọng tâm của từng cấp, nhưng **không phải bản sao đề cương chính thức**. Khi ôn thi, nên làm thêm đề thi thử HSK chuẩn mới.
