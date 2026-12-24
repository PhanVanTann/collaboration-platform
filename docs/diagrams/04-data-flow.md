# 4. Sơ đồ luồng dữ liệu (DFD)

## 4.1. Mức 0 — Sơ đồ ngữ cảnh

```mermaid
flowchart LR
    NguoiDung["Người dùng<br/>(thành viên, chủ dự án)"]
    Google["Google OAuth"]
    Email["Dịch vụ gửi email"]
    ThanhToan["Cổng thanh toán"]
    QuanTri["Quản trị viên"]

    HT(("Hệ thống<br/>Bảng Ghép Đội"))

    NguoiDung -->|"hồ sơ, dự án, yêu cầu,<br/>tin nhắn, đánh giá"| HT
    HT -->|"danh sách dự án, gợi ý ghép đội,<br/>thông báo, kết quả tìm kiếm"| NguoiDung

    HT <-->|"xác thực tài khoản"| Google
    HT -->|"email thông báo,<br/>khôi phục mật khẩu"| Email
    HT <-->|"giao dịch gói VIP"| ThanhToan

    QuanTri -->|"xử lý báo cáo,<br/>cập nhật danh mục"| HT
    HT -->|"báo cáo vi phạm,<br/>thống kê"| QuanTri
```

## 4.2. Mức 1 — Phân rã các tiến trình chính

```mermaid
flowchart TB
    U["Người dùng"]
    G["Google OAuth"]
    M["Dịch vụ email"]

    P1["1.0<br/>Quản lý<br/>tài khoản"]
    P2["2.0<br/>Quản lý<br/>dự án"]
    P3["3.0<br/>Xử lý yêu cầu<br/>tham gia"]
    P4["4.0<br/>Ghép đội<br/>tự động"]
    P5["5.0<br/>Trao đổi<br/>tin nhắn"]
    P6["6.0<br/>Hỏi đáp<br/>công khai"]
    P7["7.0<br/>Đánh giá<br/>và uy tín"]
    P8["8.0<br/>Thông báo"]

    D1[("D1 — Người dùng<br/>User, UserSkill, UserRole")]
    D2[("D2 — Dự án<br/>Project, ProjectRole, RoleSkill, Tag")]
    D3[("D3 — Tham gia<br/>JoinRequest, ProjectMember")]
    D4[("D4 — Ghép đội<br/>MatchSuggestion")]
    D5[("D5 — Hội thoại<br/>Conversation, Message")]
    D6[("D6 — Hỏi đáp<br/>ProjectQuestion, ProjectAnswer")]
    D7[("D7 — Đánh giá<br/>Review")]
    D8[("D8 — Thông báo<br/>Notification")]

    U -->|đăng ký, sửa hồ sơ| P1
    P1 <-->|xác thực| G
    P1 <--> D1

    U -->|đăng và sửa dự án| P2
    P2 <--> D2
    P2 -->|đọc chủ dự án| D1

    U -->|gửi yêu cầu| P3
    P3 <--> D3
    P3 -->|đọc vị trí trống| D2
    P3 -->|đọc hồ sơ, kỹ năng| D1
    P3 -->|ghi thành viên mới| D5

    P4 -->|đọc kỹ năng và uy tín| D1
    P4 -->|đọc vị trí và kỹ năng yêu cầu| D2
    P4 -->|đọc lịch sử hợp tác| D3
    P4 -->|đọc đánh giá| D7
    P4 <--> D4
    P4 -->|tạo thành viên khi đủ hai bên| D3
    U -->|đồng ý hoặc từ chối| P4

    U -->|gửi tin nhắn| P5
    P5 <--> D5
    P5 -->|kiểm tra thành viên| D3

    U -->|hỏi và trả lời| P6
    P6 <--> D6

    U -->|chấm sao, viết nhận xét| P7
    P7 <--> D7
    P7 -->|xác minh từng cùng nhóm| D3
    P7 -->|cập nhật điểm uy tín| D1

    P3 -->|sự kiện| P8
    P4 -->|sự kiện| P8
    P5 -->|sự kiện| P8
    P6 -->|sự kiện| P8
    P7 -->|sự kiện| P8
    P8 <--> D8
    P8 -->|email| M
    P8 -->|thông báo trong ứng dụng| U
```

**Đọc sơ đồ này thế nào:** tiến trình `4.0 Ghép đội` đọc từ **năm** kho dữ liệu khác nhau (hồ sơ, dự án, lịch sử tham gia, đánh giá) nhưng chỉ ghi vào kho của riêng nó — trừ lúc ghép thành công mới ghi thành viên mới. Đây là lý do nó chạy ở tiến trình nền: đọc nhiều, tính nặng, không nên chặn thao tác người dùng.

---
