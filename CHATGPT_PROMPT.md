# Prompt tạo bài đọc N2 cho ChatGPT

Sao chép toàn bộ nội dung dưới đây và dán vào ChatGPT.
Điền vào phần [THAY THẾ] trước khi gửi.

---

## PROMPT (copy từ đây)

```
Hãy tạo một bài đọc hiểu tiếng Nhật chuẩn JLPT N2 dưới dạng JSON theo đúng schema dưới đây.

=== YÊU CẦU NỘI DUNG ===

Loại bài: [THAY THẾ: short / medium / long / integrated / info-search]
Chủ đề:   [THAY THẾ: ví dụ — môi trường, công nghệ, giáo dục, xã hội, công việc...]
ID bài:   [THAY THẾ: ví dụ — n2-set-007]

Hướng dẫn nội dung:
- Tiếng Nhật phải tự nhiên, đúng trình độ N2 (không quá N1 văn học, không quá N4 thông thường)
- Dùng ngữ pháp N2 quen thuộc: 〜ため、〜において、〜に対して、〜ことで、〜によって、〜一方で、〜に関して
- Không sao chép đề thi JLPT thật — hãy tạo nội dung gốc theo phong cách đề thi
- Giải thích tiếng Việt phải rõ ràng, tự nhiên, không dịch máy

=== SCHEMA JSON BẮT BUỘC ===

{
  "id": "n2-set-XXX",              // string, ID duy nhất, không trùng bài khác
  "level": "N2",                   // luôn là "N2"
  "title": "...",                  // tiêu đề bài (tiếng Nhật)
  "type": "...",                   // MỘT trong: short / medium / long / integrated / info-search
  "recommendedTimeSec": 0,         // số giây — xem bảng bên dưới
  "intro": "...",                  // mô tả ngắn bằng tiếng Việt (1-2 câu, giúp học viên biết đây là dạng bài gì)
  
  "vocabPreview": [                // 5–10 từ quan trọng xuất hiện trong bài
    {
      "word": "漢字",              // từ tiếng Nhật
      "reading": "かんじ",         // cách đọc hiragana
      "meaningVi": "chữ Hán",     // nghĩa tiếng Việt
      "hint": "..."               // gợi ý ngữ cảnh ngắn bằng tiếng Việt (tùy chọn)
    }
  ],

  "passage": [                     // các đoạn văn
    {
      "id": "p1",                  // p1, p2, p3, ... (theo thứ tự)
      "text": "..."                // nội dung đoạn tiếng Nhật
    }
  ],

  "questions": [                   // câu hỏi trắc nghiệm
    {
      "id": "q1",                  // q1, q2, q3, ...
      "text": "...",               // câu hỏi tiếng Nhật
      "options": [                 // ĐÚNG 4 lựa chọn, không hơn không kém
        { "index": 0, "text": "..." },
        { "index": 1, "text": "..." },
        { "index": 2, "text": "..." },
        { "index": 3, "text": "..." }
      ],
      "answerIndex": 0             // chỉ số đáp án đúng: 0, 1, 2, hoặc 3
    }
  ],

  "fullTranslationVi": [           // bản dịch tiếng Việt — CÙNG SỐ PHẦN TỬ với passage
    "Dịch đoạn p1...",
    "Dịch đoạn p2..."
  ],

  "tipsVi": [                      // 4–5 mẹo làm bài tiếng Việt, phù hợp với loại bài
    "Mẹo 1...",
    "Mẹo 2..."
  ],

  "explanations": [                // CÙNG SỐ PHẦN TỬ với questions
    {
      "questionIndex": 0,          // chỉ số câu hỏi (bắt đầu từ 0)
      "evidenceParagraphId": "p1", // id đoạn văn chứa bằng chứng
      "evidenceSentence": "...",   // câu trích dẫn từ bài làm bằng chứng (tiếng Nhật)
      "correctReasonVi": "...",    // tại sao đáp án đúng là đúng (tiếng Việt)
      "distractorReasonsVi": [     // ĐÚNG 3 phần tử — lý do 3 đáp án SAI (tiếng Việt)
        "Lý do đáp án sai thứ nhất...",
        "Lý do đáp án sai thứ hai...",
        "Lý do đáp án sai thứ ba..."
      ]
    }
  ]
}

=== QUY TẮC distractorReasonsVi (QUAN TRỌNG) ===

distractorReasonsVi phải có ĐÚNG 3 phần tử.
Thứ tự: liệt kê các đáp án SAI theo chỉ số tăng dần (bỏ qua chỉ số đúng).

Ví dụ: nếu answerIndex = 1 (đáp án đúng là index 1)
→ Các đáp án sai là: index 0, index 2, index 3
→ distractorReasonsVi[0] = lý do index 0 sai
→ distractorReasonsVi[1] = lý do index 2 sai
→ distractorReasonsVi[2] = lý do index 3 sai

Ví dụ: nếu answerIndex = 3 (đáp án đúng là index 3)
→ Các đáp án sai là: index 0, index 1, index 2
→ distractorReasonsVi[0] = lý do index 0 sai
→ distractorReasonsVi[1] = lý do index 1 sai
→ distractorReasonsVi[2] = lý do index 2 sai

=== BẢNG THỜI GIAN CHUẨN ===

| type         | recommendedTimeSec | Số câu hỏi | Số đoạn văn |
|--------------|-------------------|------------|-------------|
| short        | 180 (3 phút)      | 2–3 câu    | 3–4 đoạn   |
| medium       | 300–360           | 3–4 câu    | 4–5 đoạn   |
| long         | 420–480           | 4–5 câu    | 6–7 đoạn   |
| integrated   | 300–360           | 3–4 câu    | 4–5 đoạn (2 văn bản A+B) |
| info-search  | 240 (4 phút)      | 3 câu      | 4–6 mục    |

=== ĐẶC ĐIỂM TỪNG LOẠI BÀI ===

SHORT (短文読解):
- Bài ngắn: thông báo, email, poster, quy định
- Câu hỏi: chi tiết, chủ thể, mục đích, hành động đúng
- Văn phong: thông báo chính thức hoặc email lịch sự

MEDIUM (中文読解):
- Bài luận ý kiến hoặc bài giải thích
- Câu hỏi: ý chính, ý kiến tác giả, suy luận, đối lập
- Văn phong: trung lập, học thuật nhẹ

LONG (長文読解):
- Bài luận dài, nhiều lập luận
- Câu hỏi: ý chính, mục đích đoạn, từ/cụm từ cụ thể, kết luận
- Câu hỏi kiểu KHÔNG (筆者が述べていないことはどれか) rất phổ biến

INTEGRATED (統合理解):
- HAI văn bản ngắn (文章A + 文章B) về cùng chủ đề, góc nhìn khác nhau
- passage bắt đầu bằng p0: giới thiệu, rồi p1–p2: 文章A, p3–p4: 文章B
- Câu hỏi: so sánh quan điểm, điểm chung, điểm khác, suy luận

INFO-SEARCH (情報検索):
- Tờ rơi, lịch, biểu mẫu, bảng thông tin, quảng cáo
- Câu hỏi: tra cứu thông tin cụ thể, điều kiện áp dụng, tình huống cụ thể
- Văn phong: ngắn gọn, có mục, có điều kiện rõ ràng

=== QUY TẮC JSON QUAN TRỌNG ===

1. Chỉ dùng dấu nháy kép thẳng " " (ASCII) cho JSON — KHÔNG dùng " " (cong/smart quotes)
2. Nếu cần trích dẫn trong chuỗi JSON, dùng dấu nháy đơn ' hoặc escape \" 
3. Dấu 〜 trong tiếng Nhật được phép dùng bình thường
4. KHÔNG bỏ dấu phẩy cuối array/object
5. Toàn bộ output phải là JSON hợp lệ — kiểm tra lại trước khi trả lời
6. KHÔNG thêm comment // hoặc /* */ vào JSON thật

=== YÊU CẦU CHẤT LƯỢNG ===

- Đáp án đúng phải có bằng chứng rõ ràng trong bài — không được "mơ hồ"
- Giải thích tại sao 3 đáp án sai là sai — phải cụ thể, chỉ ra điểm sai
- Bản dịch tiếng Việt phải trung thực với nguyên văn — không dịch quá thoát
- Từ vựng preview phải THỰC SỰ xuất hiện trong passage
- Mẹo làm bài phải phù hợp với loại bài đó, không chung chung

Hãy trả về JSON hợp lệ duy nhất, không có giải thích hay markdown xung quanh.
```

---

## Hướng dẫn sử dụng sau khi có JSON

### Bước 1: Lưu file
Lưu JSON vào file tên `n2-set-XXX.json` (thay XXX bằng số thứ tự).

### Bước 2: Thêm vào web
**Cách A — Dùng nút "Thêm bài" trên web (khuyến nghị):**
1. Mở web tại http://localhost:5173
2. Nhấn nút **"+ Thêm bài"** ở góc phải header
3. Chọn tab **"Tải file JSON"** → kéo thả hoặc chọn file
4. Nhấn **"Kiểm tra & Thêm bài"** — web sẽ validate và thêm ngay

**Cách B — Thêm vào thư mục data (dùng khi build):**
1. Copy file vào `public/data/`
2. Mở `public/data/manifest.json` và thêm tên file vào cuối danh sách:
   ```json
   [
     "n2-set-001.json",
     "...",
     "n2-set-XXX.json"
   ]
   ```
3. Refresh trình duyệt — bài mới sẽ xuất hiện tự động

### Bước 3: Kiểm tra JSON trước khi dùng
Dán JSON vào https://jsonlint.com để kiểm tra cú pháp trước khi tải lên.

---

## Ví dụ chủ đề gợi ý

| Loại bài     | Chủ đề gợi ý |
|--------------|-------------|
| short        | Thông báo thay đổi giờ làm việc, Quy định sử dụng phòng họp, Email xác nhận đặt hàng, Poster sự kiện công ty |
| medium       | Ý kiến về mạng xã hội và sức khỏe tâm thần, Lợi ích của du lịch nội địa, Tầm quan trọng của giấc ngủ, Sự thay đổi trong thói quen mua sắm |
| long         | Cải cách y tế Nhật Bản, Vấn đề dân số già hóa, Tác động của AI đến thị trường lao động, Phong trào bảo vệ môi trường |
| integrated   | Hai ý kiến về làm thêm giờ, Hai quan điểm về giáo dục trực tuyến, Tranh luận về du lịch bền vững |
| info-search  | Lịch khóa học tiếng Anh, Quy định tham gia hội thảo, Bảng giá dịch vụ thư viện, Điều kiện xin học bổng |

---

## Lỗi thường gặp khi ChatGPT tạo JSON

| Lỗi | Nguyên nhân | Cách sửa |
|-----|-------------|---------|
| Dấu ngoặc cong `"` `"` | ChatGPT dùng smart quotes | Tìm và thay bằng `"` thẳng |
| `distractorReasonsVi` có 4 phần tử | Nhầm số lượng | Phải đúng 3 phần tử |
| `options` không đủ 4 | Thiếu lựa chọn | Phải đúng 4 `{index, text}` |
| `passage` là mảng chuỗi | Sai định dạng | Phải là `[{"id":"p1","text":"..."}]` |
| `explanations` ít hơn `questions` | Thiếu giải thích | Số phần tử phải bằng nhau |
| `id` trùng với bài có sẵn | Dùng lại ID cũ | Đặt ID mới duy nhất |
| Comment `//` trong JSON | JSON không hỗ trợ comment | Xóa tất cả comment |
