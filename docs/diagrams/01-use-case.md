# 1. Sơ đồ use case — tổng quan

## 1.1. Sơ đồ tổng quan — bản in một trang ngang

Gom 46 use case chi tiết thành **18 use case tổng quát** để vừa một trang khổ ngang. Tác nhân người dùng đặt bên trái, tác nhân hệ thống và dịch vụ ngoài đặt bên phải. Danh mục đầy đủ xem [bảng danh mục bên dưới](#13-danh-mục-use-case-đầy-đủ).

```mermaid
flowchart LR
    K(["Khách"])
    T(["Thành viên"])
    C(["Chủ dự án"])
    N(["Thành viên<br/>nhóm"])

    subgraph S["HỆ THỐNG BẢNG GHÉP ĐỘI"]
        direction TB
        U1("1 Đăng ký / Đăng nhập")
        U2("2 Quản lý hồ sơ và kỹ năng")
        U3("3 Duyệt và tìm dự án")
        U4("4 Duyệt và tìm thành viên")
        U5("5 Đăng và quản lý dự án")
        U6("6 Gửi yêu cầu tham gia")
        U7("7 Duyệt / Từ chối yêu cầu")
        U8("8 Mời người vào dự án")
        U9("9 Phản hồi gợi ý ghép đội")
        U10("10 Tính điểm và tạo gợi ý")
        U11("11 Chat nhóm dự án")
        U12("12 Nhắn tin riêng")
        U13("13 Hỏi đáp công khai")
        U14("14 Đánh giá đồng đội")
        U15("15 Quản lý thông báo")
        U16("16 Gửi thông báo")
        U17("17 Mua gói thành viên")
        U18("18 Quản trị danh mục và vi phạm")
    end

    G(["Google<br/>OAuth"])
    P(["Cổng<br/>thanh toán"])
    BG(["Bộ ghép đội"])
    BT(["Bộ thông báo"])
    QT(["Quản trị"])

    K --- U1
    K --- U3
    T --- U2
    T --- U4
    T --- U5
    T --- U6
    T --- U9
    T --- U12
    T --- U13
    T --- U15
    T --- U17
    C --- U7
    C --- U8
    N --- U11
    N --- U14

    U1 --- G
    U17 --- P
    U10 --- BG
    U16 --- BT
    U18 --- QT
```

> Dùng đường nối không mũi tên theo đúng quy ước UML: quan hệ giữa tác nhân và use case là **association**, không có chiều. Chiều chỉ xuất hiện ở quan hệ include/extend giữa các use case (xem [02-use-case-detail.md](./02-use-case-detail.md)).

---

## 1.2. Phân cấp tác nhân

Tác nhân con làm được mọi việc của tác nhân cha, nên ở sơ đồ 1.1 không cần vẽ lại các đường trùng lặp.

```mermaid
flowchart BT
    K(["Khách"])
    T(["Thành viên"])
    U(["Người xin<br/>tham gia"])
    C(["Chủ dự án"])
    N(["Thành viên nhóm"])
    V(["VIP"])
    QT(["Quản trị viên"])

    T ==>|kế thừa| K
    U ==>|kế thừa| T
    C ==>|kế thừa| T
    N ==>|kế thừa| T
    V ==>|kế thừa| T
    QT ==>|kế thừa| T
```

| Tác nhân | Loại | Phát sinh khi | Phạm vi quyền |
|---|---|---|---|
| Khách | Chính | Mặc định, chưa đăng nhập | Chỉ xem nội dung công khai |
| Thành viên | Chính | Đăng nhập thành công | Tác nhân cơ sở của mọi vai trò dưới |
| Người xin tham gia | Chính | Gửi yêu cầu vào một dự án | Vai trò tạm thời, hết khi có kết quả |
| Chủ dự án | Chính | Tạo một dự án | Chỉ trên **dự án của mình** |
| Thành viên nhóm | Chính | Được duyệt vào một dự án | Chỉ trong phạm vi nhóm đó |
| VIP | Chính | Mua gói trả phí | Khác ở **giới hạn số lượng**, không có chức năng riêng |
| Quản trị viên | Chính | Hệ thống gán thủ công | Danh mục và xử lý vi phạm |
| Bộ ghép đội | Hệ thống | Worker chạy nền | Tự tính điểm, tự tạo gợi ý |
| Bộ thông báo | Hệ thống | Worker chạy nền | Nhận sự kiện, sinh thông báo |
| Google · Email · Thanh toán | Ngoài | Khi cần | Hệ thống gọi ra, không ngược lại |

> **Vì sao Bộ ghép đội là tác nhân chứ không phải use case:** nó tự chạy theo lịch và tự tạo dữ liệu mới, không chờ người dùng bấm gì. Theo UML, thành phần tự khởi xướng hành vi thì vẽ như tác nhân.

---

## 1.3. Danh mục use case đầy đủ

46 use case chi tiết, gom thành 18 nhóm ở sơ đồ 1.1. Bảng dễ tra cứu hơn sơ đồ khi số lượng lớn.

| Mã | Use case | Tác nhân | Thuộc nhóm ở sơ đồ 1.1 |
|---|---|---|---|
| A1 | Đăng ký tài khoản | Khách | 1 |
| A2 | Đăng nhập email / Google | Khách | 1 |
| A3 | Khôi phục mật khẩu | Khách | 1 |
| A4 | Liên kết tài khoản Google | Thành viên | 1 |
| A5 | Sửa thông tin hồ sơ | Thành viên | 2 |
| A6 | Quản lý kỹ năng và mức độ | Thành viên | 2 |
| A7 | Đặt trạng thái tìm nhóm | Thành viên | 2 |
| A8 | Tạm ẩn hoặc xoá tài khoản | Thành viên | 2 |
| B1 | Xem dự án công khai | Khách | 3 |
| B2 | Xem hồ sơ công khai | Khách | 4 |
| B3 | Lọc dự án theo loại, kỹ năng, thẻ | Thành viên | 3 |
| B4 | Lọc người theo kỹ năng, trường, ngành | Thành viên | 4 |
| B5 | Tìm kiếm theo từ khoá | Thành viên | 3, 4 |
| C1 | Đăng dự án mới | Thành viên | 5 |
| C2 | Thêm / sửa / xoá vị trí tuyển | Chủ dự án | 5 |
| C3 | Khai báo kỹ năng yêu cầu cho vị trí | Chủ dự án | 5 |
| C4 | Sửa thông tin dự án | Chủ dự án | 5 |
| C5 | Đổi trạng thái dự án | Chủ dự án | 5 |
| C6 | Đánh dấu dự án hoàn thành | Chủ dự án | 5 |
| D1 | Gửi yêu cầu tham gia | Người xin tham gia | 6 |
| D2 | Huỷ yêu cầu đang chờ | Người xin tham gia | 6 |
| D3 | Duyệt yêu cầu | Chủ dự án | 7 |
| D4 | Từ chối yêu cầu kèm lý do | Chủ dự án | 7 |
| D5 | Mời người vào dự án | Chủ dự án | 8 |
| D6 | Rời nhóm | Thành viên nhóm | 7 |
| E1 | Tính điểm khớp | Bộ ghép đội | 10 |
| E2 | Tạo gợi ý ghép đội | Bộ ghép đội | 10 |
| E3 | Đồng ý gợi ý | Thành viên, Chủ dự án | 9 |
| E4 | Từ chối gợi ý | Thành viên, Chủ dự án | 9 |
| E5 | Xem lý do và điểm thành phần | Thành viên | 9 |
| E6 | Tắt nhận gợi ý | Thành viên | 2 |
| F1 | Gửi tin trong chat nhóm | Thành viên nhóm | 11 |
| F2 | Nhắn tin riêng | Thành viên | 12 |
| F3 | Xem hộp thư gộp | Thành viên | 12 |
| F4 | Đánh dấu đã đọc hội thoại | Thành viên | 12 |
| F5 | Đặt câu hỏi công khai | Thành viên | 13 |
| F6 | Trả lời câu hỏi | Thành viên | 13 |
| G1 | Đánh giá đồng đội | Thành viên nhóm | 14 |
| G2 | Xem đánh giá nhận được | Thành viên | 14 |
| H1 | Sinh và gửi thông báo | Bộ thông báo | 16 |
| H2 | Xem và đánh dấu đã đọc thông báo | Thành viên | 15 |
| H3 | Cài đặt thông báo email | Thành viên | 15 |
| H4 | Mua / huỷ gói thành viên | Thành viên | 17 |
| H5 | Xem ai ghé hồ sơ | VIP | 17 |
| H6 | Đẩy dự án lên đầu bảng | VIP | 17 |
| H7 | Xử lý báo cáo vi phạm | Quản trị | 18 |
| H8 | Quản lý danh mục kỹ năng và thẻ | Quản trị | 18 |

---
