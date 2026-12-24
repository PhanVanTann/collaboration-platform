# 9. Hành trình người dùng

Sơ đồ này đo *cảm xúc* ở mỗi bước (thang 1–5) để thấy chỗ nào dễ làm người dùng bỏ cuộc.

```mermaid
journey
    title Hành trình của người lần đầu tìm nhóm
    section Làm quen
      Nghe bạn giới thiệu nền tảng: 3: Người dùng
      Đăng ký bằng Google: 5: Người dùng
      Điền hồ sơ và kỹ năng: 2: Người dùng
    section Tìm kiếm
      Duyệt bảng nhiệm vụ: 4: Người dùng
      Lọc theo kỹ năng của mình: 5: Người dùng
      Đọc chi tiết vài dự án: 4: Người dùng
      Đặt câu hỏi dưới dự án: 3: Người dùng
    section Xin tham gia
      Viết lời nhắn: 2: Người dùng
      Gửi yêu cầu: 4: Người dùng
      Chờ phản hồi: 1: Người dùng
      Được duyệt vào nhóm: 5: Người dùng
    section Làm việc
      Chào nhóm trong chat: 4: Người dùng
      Nhận phần việc: 4: Người dùng
      Hoàn thành dự án: 5: Người dùng
    section Sau dự án
      Đánh giá đồng đội: 3: Người dùng
      Nhận đánh giá tốt: 5: Người dùng
      Được gợi ý dự án mới: 5: Người dùng
```

**Ba điểm trũng cần cải thiện:**

| Bước | Điểm | Vấn đề | Cách xử lý trong thiết kế |
|---|---|---|---|
| Điền hồ sơ và kỹ năng | 2 | Nhiều việc phải làm trước khi thấy giá trị | Cho duyệt dự án trước, chỉ nhắc khai kỹ năng khi sắp gửi yêu cầu |
| Viết lời nhắn | 2 | Không biết viết gì, mà lại bắt tối thiểu 30 ký tự | Có 4 nút gợi ý mở đầu câu, bấm vào là chèn sẵn mẫu |
| **Chờ phản hồi** | **1** | Gửi xong im lặng, không biết bao giờ có kết quả | Hiển thị tỉ lệ phản hồi của chủ dự án; cho nhắn riêng trong lúc chờ; ghép đội tự động là lối thoát khi chờ quá lâu |

Điểm trũng sâu nhất là **chờ phản hồi** — đây chính là lý do tính năng ghép đội tự động tồn tại: người dùng không phải ngồi chờ một phía mà hệ thống chủ động tìm giúp.
