# Bộ sơ đồ hệ thống

Tất cả sơ đồ viết bằng Mermaid — GitHub, GitLab và VS Code (có tiện ích Mermaid) đều tự render thành hình khi mở file này.

| Mục | Sơ đồ | Trả lời câu hỏi |
|---|---|---|
| [1](#1-sơ-đồ-use-case) | Use case — 9 sơ đồ + bảng danh mục + 3 đặc tả | Ai làm được gì, các use case gọi nhau ra sao |
| [2](#2-sơ-đồ-tuần-tự-sequence) | Tuần tự (sequence) | Các thành phần trao đổi với nhau theo thứ tự nào |
| [3](#3-sơ-đồ-luồng-dữ-liệu-dfd) | Luồng dữ liệu (DFD) | Dữ liệu đi từ đâu tới đâu, lưu ở chỗ nào |
| [4](#4-sơ-đồ-trạng-thái-state-machine) | Trạng thái | Một bản ghi đi qua những trạng thái nào |
| [5](#5-sơ-đồ-hoạt-động-activity) | Hoạt động (activity) | Quy trình nghiệp vụ rẽ nhánh ra sao |
| [6](#6-sơ-đồ-kiến-trúc-và-triển-khai) | Kiến trúc & triển khai | Hệ thống gồm những khối nào, chạy ở đâu |
| [7](#7-sơ-đồ-lớp-class) | Lớp (class) | Các thực thể chính và quan hệ |
| [8](#8-hành-trình-người-dùng) | Hành trình người dùng | Người dùng trải qua cảm xúc gì ở mỗi bước |

Tổng cộng **24 sơ đồ**. Sơ đồ quan hệ dữ liệu chi tiết (ERD) nằm riêng ở [`database-erd.md`](./database-erd.md).

**Quy ước đọc sơ đồ use case:**

| Ký hiệu | Nghĩa |
|---|---|
| Hình bo tròn dài `( )` | Tác nhân (actor) |
| Hình bo tròn `( )` trong khung | Use case |
| Đường nối không mũi tên `———` | Tác nhân thực hiện use case (association, không có chiều) |
| Mũi tên đậm `══>` kèm "kế thừa" | Tổng quát hoá tác nhân — con làm được mọi việc của cha |
| Mũi tên đứt `-. include .->` | Use case gốc **luôn** gọi use case con |
| Mũi tên đứt `-. extend .->` | Use case mở rộng, chỉ chạy trong điều kiện nhất định |

**Cách đọc mục 1:** xem [sơ đồ tổng quan 1.1](#11-sơ-đồ-tổng-quan--bản-in-một-trang-ngang) trước để nắm bức tranh chung (vừa một trang in ngang), rồi tra [bảng 1.3](#13-danh-mục-use-case-đầy-đủ) khi cần chi tiết từng use case, cuối cùng xem các sơ đồ 1.4–1.9 để hiểu use case nào gọi use case nào.

---

## 1. Sơ đồ use case

### 1.1. Sơ đồ tổng quan — bản in một trang ngang

Gom 46 use case chi tiết thành **18 use case tổng quát** để vừa một trang khổ ngang. Tác nhân người dùng đặt bên trái, tác nhân hệ thống và dịch vụ ngoài đặt bên phải. Danh mục đầy đủ xem [bảng ở mục 1.3](#13-danh-mục-use-case-đầy-đủ).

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

> Dùng đường nối không mũi tên theo đúng quy ước UML: quan hệ giữa tác nhân và use case là **association**, không có chiều. Chiều chỉ xuất hiện ở quan hệ include/extend giữa các use case (mục 1.4 trở đi).

---

### 1.2. Phân cấp tác nhân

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

### 1.3. Danh mục use case đầy đủ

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

### 1.4. Chi tiết — Gửi yêu cầu tham gia

```mermaid
flowchart LR
    U(["Người xin<br/>tham gia"])
    D1("D1 Gửi yêu cầu tham gia")

    I1("Xác thực phiên")
    I2("Chọn vị trí muốn nhận")
    I3("Kiểm tra lời nhắn ≥ 30 ký tự")
    I4("Kiểm tra không trùng yêu cầu")
    I5("Kiểm tra vị trí còn chỗ")

    X1("Nhắn riêng hỏi chủ dự án")
    X2("Đặt câu hỏi công khai")

    U --- D1
    D1 -. include .-> I1
    D1 -. include .-> I2
    D1 -. include .-> I3
    D1 -. include .-> I4
    D1 -. include .-> I5
    X1 -. extend .-> D1
    X2 -. extend .-> D1
```

Hai use case mở rộng là **tuỳ chọn** — người dùng gửi thẳng yêu cầu được, không bắt buộc phải hỏi trước.

---

### 1.5. Chi tiết — Duyệt và từ chối yêu cầu

```mermaid
flowchart LR
    C(["Chủ dự án"])
    D3("D3 Duyệt yêu cầu")
    D4("D4 Từ chối yêu cầu")

    I6("Xem hồ sơ người gửi")
    I7("Đối chiếu kỹ năng với vị trí")
    I8("Nhập lý do từ chối")
    X3("Hoàn tác quyết định")
    SH("Thêm thành viên vào nhóm")

    C --- D3
    C --- D4
    D3 -. include .-> I6
    D3 -. include .-> I7
    D3 -. include .-> SH
    D4 -. include .-> I6
    D4 -. include .-> I8
    X3 -. extend .-> D3
    X3 -. extend .-> D4
```

`Nhập lý do từ chối` là **include** chứ không phải extend — từ chối mà không nêu lý do là trải nghiệm tệ nhất với người xin tham gia, nên bắt buộc (quy tắc FR-JOIN-07).

---

### 1.6. Chi tiết — Thêm thành viên vào nhóm (use case dùng chung)

```mermaid
flowchart LR
    D3("D3 Duyệt yêu cầu")
    E3("E3 Đồng ý gợi ý<br/>đủ hai bên")

    SH("Thêm thành viên<br/>vào nhóm")

    S1("Tạo bản ghi thành viên")
    S2("Tăng số chỗ đã lấp")
    S3("Thêm vào phòng chat nhóm")
    S4("Huỷ gợi ý còn treo")
    S5("Thông báo cả nhóm")

    D3 -. include .-> SH
    E3 -. include .-> SH
    SH -. include .-> S1
    SH -. include .-> S2
    SH -. include .-> S3
    SH -. include .-> S4
    SH -. include .-> S5
```

**Vì sao tách riêng một sơ đồ:** đây là use case được **hai luồng khác nhau cùng gọi** — duyệt yêu cầu (D3) và ghép đội thành công (E3). Nếu không tách, 5 bước con phải viết lặp ở hai chỗ, sửa một nơi rất dễ quên nơi còn lại. Năm bước này cũng chính là nội dung của một transaction duy nhất ở [sơ đồ tuần tự 2.1](#21-xin-tham-gia-và-được-duyệt).

---

### 1.7. Chi tiết — Ghép đội tự động

```mermaid
flowchart LR
    L(["Lịch chạy<br/>định kỳ"])
    BG(["Bộ ghép đội"])
    T(["Thành viên"])

    E1("E1 Tính điểm khớp")
    E2("E2 Tạo gợi ý")
    E3("E3 Phản hồi gợi ý")

    e1("Đọc kỹ năng hai phía")
    e2("Đọc lịch sử hợp tác chung")
    e3("Đọc điểm uy tín")
    e4("Áp điểm phạt")
    e5("Lọc điểm ≥ 55")
    e6("Kiểm tra trạng thái hai phía")
    SH("Thêm thành viên vào nhóm")
    x1("Xem điểm thành phần")

    L --- E1
    BG --- E1
    BG --- E2
    T --- E3

    E1 -. include .-> e1
    E1 -. include .-> e2
    E1 -. include .-> e3
    E1 -. include .-> e4
    E2 -. include .-> E1
    E2 -. include .-> e5
    E3 -. include .-> e6
    e6 -. include .-> SH
    x1 -. extend .-> E3
```

`E2 Tạo gợi ý` **include** `E1 Tính điểm` — không thể tạo gợi ý mà chưa tính điểm. Còn `SH Thêm thành viên` chỉ chạy khi `e6` xác nhận cả hai phía đã đồng ý.

---

### 1.8. Chi tiết — Trao đổi

```mermaid
flowchart LR
    N(["Thành viên<br/>nhóm"])
    T(["Thành viên"])

    F1("F1 Chat nhóm dự án")
    F2("F2 Nhắn tin riêng")

    f1("Kiểm tra quyền trong hội thoại")
    f2("Lưu tin nhắn")
    f3("Phát tin thời gian thực")
    f4("Cập nhật số tin chưa đọc")
    fx("Tạo hội thoại mới nếu chưa có")

    N --- F1
    T --- F2

    F1 -. include .-> f1
    F1 -. include .-> f2
    F1 -. include .-> f3
    F1 -. include .-> f4
    F2 -. include .-> f1
    F2 -. include .-> f2
    F2 -. include .-> f3
    F2 -. include .-> f4
    fx -. extend .-> F2
```

**Hai use case dùng chung cả 4 bước con** — đây là hệ quả trực tiếp của việc gộp chat nhóm và nhắn riêng vào một mô hình `Conversation`. Nếu tách thành hai bảng riêng, sơ đồ này sẽ có hai nhánh song song gần như giống hệt nhau, và mọi thay đổi phải sửa hai lần.

`fx` là **extend** vì chỉ lần nhắn đầu tiên với một người mới phải tạo hội thoại. Chat nhóm không cần vì hội thoại tạo sẵn từ lúc đăng dự án.

---

### 1.9. Chi tiết — Đánh giá sau hợp tác

```mermaid
flowchart LR
    N(["Thành viên<br/>nhóm"])
    G1("G1 Đánh giá đồng đội")

    g1("Xác minh từng cùng nhóm")
    g2("Chặn tự đánh giá mình")
    g3("Lưu ở trạng thái chờ")
    g4("Kiểm tra phía kia đã gửi")
    g5("Mở khoá cả hai cùng lúc")
    g6("Tính lại điểm uy tín")
    gx("Chọn nhãn điểm nổi bật")

    N --- G1
    G1 -. include .-> g1
    G1 -. include .-> g2
    G1 -. include .-> g3
    G1 -. include .-> g4
    g4 -. include .-> g5
    g5 -. include .-> g6
    gx -. extend .-> G1
```

Chuỗi `g4 → g5 → g6` là cơ chế **mở khoá hai chiều**: chỉ khi cả hai phía cùng gửi thì đánh giá mới công khai và mới tính vào uy tín. Giấu kín trước đó để loại bỏ động cơ trả đũa.

---

### 1.10. Đặc tả chi tiết use case trọng tâm

#### UC-D1 — Gửi yêu cầu tham gia

| Mục | Nội dung |
|---|---|
| **Mã** | UC-D1 |
| **Tác nhân chính** | Người xin tham gia |
| **Tác nhân phụ** | Bộ thông báo |
| **Mục tiêu** | Người dùng bày tỏ nguyện vọng tham gia một dự án kèm lý do thuyết phục |
| **Tiền điều kiện** | Đã đăng nhập · dự án ở trạng thái ĐANG TUYỂN · chưa là thành viên dự án |
| **Hậu điều kiện thành công** | Tạo `JoinRequest` trạng thái `PENDING` · chủ dự án nhận thông báo |
| **Liên quan** | include: Xác thực phiên, Chọn vị trí, Kiểm tra độ dài lời nhắn, Kiểm tra yêu cầu trùng, Kiểm tra vị trí còn chỗ<br/>extend: Nhắn riêng hỏi chủ dự án, Đặt câu hỏi công khai |

**Luồng chính:**

1. Người dùng mở trang chi tiết dự án
2. Bấm "Xin tham gia nhiệm vụ"
3. Hệ thống hiển thị danh sách vị trí còn trống, vô hiệu hoá vị trí đã đủ người
4. Người dùng chọn một vị trí (hoặc chọn "Không chọn vị trí cụ thể")
5. Người dùng viết lời nhắn
6. Hệ thống kiểm tra lời nhắn đạt tối thiểu 30 ký tự, mở nút Gửi
7. Người dùng bấm "Gửi yêu cầu"
8. Hệ thống kiểm tra các điều kiện (BR-01, BR-02, BR-03)
9. Hệ thống tạo `JoinRequest`, đẩy việc gửi thông báo vào hàng đợi
10. Hệ thống hiển thị màn hình xác nhận kèm nút nhắn riêng cho chủ dự án

**Luồng phụ:**

- **6a.** Lời nhắn chưa đủ 30 ký tự → nút Gửi vô hiệu, hiện số ký tự còn thiếu
- **4a.** Người dùng bấm gợi ý mở đầu câu → hệ thống chèn mẫu câu, đặt con trỏ vào chỗ cần điền
- **2a.** Người dùng chưa khai kỹ năng → hệ thống nhắc cập nhật hồ sơ trước (không chặn)

**Luồng ngoại lệ:**

- **8a.** Đã có yêu cầu `PENDING` cho dự án này → trả lỗi 409, hướng dẫn xem yêu cầu cũ
- **8b.** Vị trí vừa đủ người trong lúc điền biểu mẫu → báo hết chỗ, đề nghị chọn vị trí khác
- **8c.** Dự án vừa chuyển sang ĐỦ NGƯỜI hoặc LƯU TRỮ → báo dự án đã đóng tuyển
- **9a.** Lỗi ghi cơ sở dữ liệu → rollback, giữ nguyên nội dung đã nhập để gửi lại

---

#### UC-E3 — Phản hồi gợi ý ghép đội

| Mục | Nội dung |
|---|---|
| **Mã** | UC-E3 |
| **Tác nhân chính** | Thành viên (phía người được gợi ý) hoặc Chủ dự án (phía dự án) |
| **Tác nhân phụ** | Bộ thông báo |
| **Mục tiêu** | Một phía bày tỏ đồng ý hoặc từ chối một gợi ý ghép đội |
| **Tiền điều kiện** | Gợi ý ở trạng thái `OPEN` · chưa quá `expiresAt` · phía đó chưa phản hồi |
| **Hậu điều kiện thành công** | Cập nhật trạng thái phía đó; **nếu đủ hai bên thì tự động tạo thành viên** |
| **Liên quan** | include: Kiểm tra trạng thái hai phía, Thêm thành viên vào nhóm<br/>extend: Xem điểm từng thành phần |

**Luồng chính:**

1. Người dùng nhận thông báo có gợi ý mới
2. Mở trang Ghép đội, xem điểm khớp và danh sách lý do
3. Bấm "Đồng ý ghép đội"
4. Hệ thống cập nhật trạng thái phía người dùng thành `ACCEPTED`
5. Hệ thống kiểm tra trạng thái phía còn lại
6. **Phía kia chưa đồng ý** → hiện "Đã gửi đồng ý, chờ phía kia xác nhận"
7. **Phía kia đã đồng ý** → chuyển `status = MATCHED`, thực hiện `Thêm thành viên vào nhóm`
8. Hệ thống hiện băng "Đã ghép đội" kèm nút vào phòng tổ đội

**Luồng phụ:**

- **2a.** Người dùng bấm "Xem điểm từng thành phần" → hiện bảng điểm 6 dòng kèm điểm phạt
- **3a.** Người dùng bấm "Bỏ qua" → `status = DECLINED`, gợi ý trượt khỏi danh sách, không gợi ý lại cặp này trong 30 ngày (BR-11)

**Luồng ngoại lệ:**

- **5a.** Vị trí đã đủ người qua luồng khác → `status = STALE`, báo "Vị trí đã có người nhận", không tạo thành viên
- **5b.** Gợi ý đã quá hạn → `status = EXPIRED`, báo hết hạn phản hồi
- **7a.** Lỗi trong transaction tạo thành viên → rollback toàn bộ, giữ `status = OPEN` để thử lại

---

#### UC-G1 — Đánh giá đồng đội

| Mục | Nội dung |
|---|---|
| **Mã** | UC-G1 |
| **Tác nhân chính** | Thành viên nhóm |
| **Mục tiêu** | Ghi nhận trải nghiệm hợp tác, đóng góp vào uy tín của đồng đội |
| **Tiền điều kiện** | Dự án ở trạng thái HOÀN THÀNH · trong vòng 30 ngày · cả hai từng là `ProjectMember` của dự án đó |
| **Hậu điều kiện thành công** | Lưu `Review`; nếu cả hai chiều đã gửi thì mở khoá công khai và tính lại uy tín |
| **Liên quan** | include: Xác minh từng cùng nhóm, Kiểm tra không tự đánh giá, Lưu ở trạng thái chờ, Kiểm tra phía kia<br/>extend: Chọn nhãn điểm nổi bật |

**Luồng chính:**

1. Dự án chuyển sang HOÀN THÀNH, mọi thành viên nhận thông báo nhắc đánh giá
2. Người dùng mở trang Đánh giá, thấy danh sách đồng đội cần đánh giá
3. Với mỗi người: chấm sao 1–5, (tuỳ chọn) chọn nhãn điểm nổi bật, viết nhận xét
4. Hệ thống yêu cầu chấm sao **đủ tất cả** mới mở nút Gửi
5. Người dùng bấm "Gửi đánh giá"
6. Hệ thống xác minh BR-06 và BR-07
7. Hệ thống lưu `Review` ở trạng thái chờ mở khoá
8. Hệ thống kiểm tra phía kia đã gửi chưa
9. **Chưa gửi** → giữ ẩn, thông báo "Hiện khi cả hai cùng gửi"
10. **Đã gửi** → mở khoá cả hai cùng lúc, tính lại điểm uy tín hai bên

**Luồng phụ:**

- **4a.** Chưa chấm đủ sao cho mọi người → nút Gửi vô hiệu, thanh tiến độ hiện còn thiếu mấy người
- **2a.** Người dùng bấm "Để sau" → giữ nguyên quyền đánh giá cho tới khi hết 30 ngày

**Luồng ngoại lệ:**

- **6a.** Người được đánh giá chưa từng cùng nhóm → từ chối, trả lỗi quyền
- **6b.** Tự đánh giá chính mình → từ chối
- **6c.** Đã đánh giá người này trong dự án này rồi → từ chối, báo đã đánh giá
- **1a.** Quá 30 ngày → đóng quyền đánh giá, các đánh giá một phía vẫn được hiển thị

---
## 2. Sơ đồ tuần tự (sequence)

### 2.1. Xin tham gia và được duyệt

```mermaid
sequenceDiagram
    autonumber
    actor U as Người xin tham gia
    participant FE as Giao diện
    participant API as Máy chủ API
    participant DB as PostgreSQL
    participant Q as Hàng đợi công việc
    actor O as Chủ dự án

    U->>FE: Mở trang dự án, bấm "Xin tham gia"
    FE->>API: GET /projects/:id
    API->>DB: Lấy dự án, vị trí trống, kỹ năng yêu cầu
    DB-->>API: Dữ liệu dự án
    API-->>FE: Chi tiết dự án
    FE-->>U: Hiện biểu mẫu chọn vị trí

    U->>FE: Chọn vị trí + viết lời nhắn
    FE->>FE: Kiểm tra lời nhắn ≥ 30 ký tự

    FE->>API: POST /projects/:id/join-requests

    API->>DB: Kiểm tra đã có yêu cầu đang chờ chưa (BR-01)
    alt Đã có yêu cầu đang chờ
        DB-->>API: Tìm thấy bản ghi
        API-->>FE: 409 — đã gửi yêu cầu rồi
        FE-->>U: Báo lỗi, không tạo trùng
    else Chưa có
        API->>DB: Kiểm tra vị trí còn chỗ (BR-03)
        API->>DB: Tạo JoinRequest trạng thái PENDING
        DB-->>API: Đã tạo
        API->>Q: Đẩy việc gửi thông báo
        API-->>FE: 201 — đã gửi
        FE-->>U: Màn hình xác nhận
    end

    Q->>DB: Tạo Notification cho chủ dự án
    Q->>O: Gửi email (nếu bật)

    O->>FE: Mở trang duyệt yêu cầu
    FE->>API: GET /projects/:id/join-requests
    API->>DB: Lấy yêu cầu + hồ sơ + kỹ năng khớp
    DB-->>API: Danh sách
    API-->>FE: Hiển thị kèm điểm khớp kỹ năng

    O->>FE: Bấm "Duyệt"
    FE->>API: PATCH /join-requests/:id trạng thái APPROVED

    Note over API,DB: Toàn bộ bước dưới nằm trong MỘT transaction
    API->>DB: Đổi trạng thái sang APPROVED
    API->>DB: Tạo ProjectMember
    API->>DB: slotsFilled += 1
    API->>DB: Thêm vào ConversationParticipant của nhóm
    API->>DB: Huỷ MatchSuggestion treo cho vị trí này (STALE)
    DB-->>API: Commit

    API->>Q: Thông báo cho người xin + cả nhóm
    API-->>FE: 200
    FE-->>O: Thẻ chuyển sang "Đã duyệt"
    Q->>U: Thông báo "Bạn đã được nhận vào nhóm"
```

**Vì sao cần transaction:** năm thao tác ghi phải cùng thành công hoặc cùng thất bại. Nếu tạo thành viên xong mà lỗi ở bước tăng `slotsFilled`, vị trí sẽ nhận thừa người.

### 2.2. Ghép đội tự động

```mermaid
sequenceDiagram
    autonumber
    participant CR as Lịch chạy nền
    participant W as Worker ghép đội
    participant DB as PostgreSQL
    participant Q as Hàng đợi thông báo
    actor U as Người được gợi ý
    actor O as Chủ dự án
    participant API as Máy chủ API

    CR->>W: Kích hoạt (dự án mới / đổi kỹ năng / quét đêm)
    W->>DB: Lấy vị trí còn trống + kỹ năng yêu cầu
    W->>DB: Lấy ứng viên có matchOptIn và không CLOSED

    loop Với mỗi cặp (người, vị trí)
        W->>W: Tính S, A, T, R, G và điểm phạt
        W->>W: score = 40S + 15A + 15T + 20R + 10G − phạt
    end

    W->>W: Lọc score ≥ 55, giới hạn 5 gợi ý mỗi người
    W->>DB: Tạo MatchSuggestion kèm reasons và breakdown
    W->>Q: Thông báo cho cả hai phía
    Q->>U: "Có gợi ý ghép đội mới"
    Q->>O: "Có ứng viên phù hợp"

    U->>API: PATCH /matches/:id — userState = ACCEPTED
    API->>DB: Cập nhật userState
    API->>DB: Kiểm tra ownerState

    alt Chủ dự án chưa trả lời
        DB-->>API: ownerState = PENDING
        API-->>U: "Đã gửi đồng ý, chờ chủ dự án"
    else Chủ dự án đã đồng ý trước đó
        DB-->>API: ownerState = ACCEPTED

        Note over API,DB: Đủ hai bên — transaction tạo thành viên
        API->>DB: status = MATCHED
        API->>DB: Tạo ProjectMember
        API->>DB: slotsFilled += 1
        API->>DB: Thêm vào phòng chat nhóm
        API->>DB: Đánh dấu STALE các gợi ý khác cho vị trí này
        DB-->>API: Commit

        API->>Q: Báo cả nhóm có thành viên mới
        API-->>U: "Đã ghép đội — vào phòng tổ đội"
    end
```

**Điểm đáng chú ý:** bước cuối phải đánh dấu `STALE` cho các gợi ý còn treo của cùng vị trí. Nếu không, người khác bấm đồng ý sau sẽ nhận được thông báo thành công rồi mới phát hiện hết chỗ.

### 2.3. Nhắn tin thời gian thực

```mermaid
sequenceDiagram
    autonumber
    actor A as Người gửi
    participant FE1 as Trình duyệt A
    participant WS as Cổng WebSocket
    participant R as Redis Pub/Sub
    participant API as Máy chủ API
    participant DB as PostgreSQL
    participant FE2 as Trình duyệt B
    actor B as Người nhận

    A->>FE1: Gõ tin nhắn, nhấn Enter
    FE1->>WS: emit "message:send"
    WS->>API: Chuyển tiếp kèm danh tính phiên

    API->>DB: Kiểm tra người gửi có trong hội thoại không
    alt Không thuộc hội thoại
        DB-->>API: Không tìm thấy participant
        API-->>FE1: Lỗi quyền truy cập
    else Hợp lệ
        API->>DB: Tạo Message
        DB-->>API: Tin đã lưu
        API->>R: publish kênh "conversation:<id>"
        R-->>WS: Phát tới mọi tiến trình đang giữ kết nối
        WS-->>FE1: emit "message:new" — xác nhận đã gửi
        WS-->>FE2: emit "message:new"
        FE2-->>B: Tin hiện ngay trong khung chat

        API->>DB: Tạo/cập nhật Notification với groupKey
        Note over API,DB: Cùng groupKey mà chưa đọc<br/>thì cộng dồn bộ đếm,<br/>không tạo dòng mới
    end

    B->>FE2: Mở hội thoại
    FE2->>API: PATCH /conversations/:id/read
    API->>DB: Cập nhật lastReadAt
    API-->>FE2: Số tin chưa đọc về 0
```

**Vì sao cần Redis Pub/Sub:** khi chạy nhiều tiến trình máy chủ, người gửi và người nhận có thể đang kết nối vào hai tiến trình khác nhau. Redis đóng vai trò cầu nối để tin nhắn tới được mọi tiến trình.

### 2.4. Đánh giá hai chiều

```mermaid
sequenceDiagram
    autonumber
    actor A as Thành viên A
    actor B as Thành viên B
    participant API as Máy chủ API
    participant DB as PostgreSQL

    Note over API,DB: Dự án chuyển sang HOÀN THÀNH,<br/>mở quyền đánh giá trong 30 ngày

    A->>API: POST /projects/:id/reviews (đánh giá B)
    API->>DB: Kiểm tra A và B từng cùng nhóm (BR-06)
    API->>DB: Kiểm tra A ≠ B (BR-07)
    API->>DB: Lưu Review, trạng thái CHỜ MỞ KHOÁ
    API->>DB: Đã có đánh giá của B cho A chưa?
    DB-->>API: Chưa có
    API-->>A: "Đã gửi — hiện khi B cũng gửi"

    Note over B: B chưa thấy gì cả

    B->>API: POST /projects/:id/reviews (đánh giá A)
    API->>DB: Lưu Review của B
    API->>DB: Đã có đánh giá của A cho B chưa?
    DB-->>API: Có rồi

    Note over API,DB: Đủ hai chiều — mở khoá cùng lúc
    API->>DB: Đánh dấu cả hai là CÔNG KHAI
    API->>DB: Tính lại điểm uy tín cho cả A và B
    API-->>B: Hiện đánh giá A dành cho B
    API-->>A: Thông báo "B đã đánh giá bạn"
```

**Vì sao giấu tới khi đủ hai bên:** nếu A thấy B cho mình 3 sao trước khi viết, rất khó để A còn viết trung thực. Mở khoá đồng thời loại bỏ động cơ trả đũa.

---

## 3. Sơ đồ luồng dữ liệu (DFD)

### 3.1. Mức 0 — Sơ đồ ngữ cảnh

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

### 3.2. Mức 1 — Phân rã các tiến trình chính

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

## 4. Sơ đồ trạng thái (state machine)

### 4.1. Vòng đời dự án

```mermaid
stateDiagram-v2
    [*] --> NHAP : tạo bản nháp
    NHAP --> DANG_TUYEN : đăng công khai
    NHAP --> [*] : xoá nháp

    DANG_TUYEN --> DU_NGUOI : mọi vị trí đã đủ
    DU_NGUOI --> DANG_TUYEN : có người rời nhóm
    DANG_TUYEN --> LUU_TRU : chủ dự án đóng sớm

    DU_NGUOI --> HOAN_THANH : chủ dự án đánh dấu xong
    DANG_TUYEN --> HOAN_THANH : xong dù chưa đủ người

    HOAN_THANH --> LUU_TRU : sau 30 ngày
    LUU_TRU --> [*]

    note right of HOAN_THANH
        Mở quyền đánh giá trong 30 ngày.
        Hết hạn thì đóng, đánh giá
        một phía vẫn được hiển thị.
    end note

    note right of DANG_TUYEN
        Chỉ ở trạng thái này mới
        nhận yêu cầu tham gia và
        sinh gợi ý ghép đội.
    end note
```

### 4.2. Yêu cầu tham gia

```mermaid
stateDiagram-v2
    [*] --> PENDING : người dùng gửi yêu cầu

    PENDING --> APPROVED : chủ dự án duyệt
    PENDING --> REJECTED : chủ dự án từ chối kèm lý do
    PENDING --> CANCELLED : người gửi tự huỷ

    APPROVED --> PENDING : chủ dự án hoàn tác
    REJECTED --> PENDING : chủ dự án hoàn tác

    APPROVED --> [*] : đã tạo thành viên
    REJECTED --> [*]
    CANCELLED --> [*]

    note right of APPROVED
        Kích hoạt: tạo ProjectMember,
        slotsFilled += 1, thêm vào
        phòng chat, huỷ gợi ý treo.
    end note

    note left of PENDING
        Mỗi người chỉ có một yêu cầu
        PENDING cho mỗi dự án (BR-01).
    end note
```

### 4.3. Gợi ý ghép đội

```mermaid
stateDiagram-v2
    [*] --> OPEN : điểm ≥ 55, hệ thống tạo gợi ý

    state OPEN {
        [*] --> ChoHaiBen
        ChoHaiBen --> MotBenDongY : một phía ACCEPTED
        MotBenDongY --> ChoHaiBen : phía kia chưa trả lời
    }

    OPEN --> MATCHED : cả hai phía ACCEPTED
    OPEN --> DECLINED : một phía DECLINED
    OPEN --> EXPIRED : quá 7 ngày không ai trả lời
    OPEN --> STALE : vị trí đã đủ người qua luồng khác

    MATCHED --> [*] : đã tạo thành viên
    DECLINED --> [*]
    EXPIRED --> [*]
    STALE --> [*]

    note right of MATCHED
        Tự động tạo ProjectMember —
        đây là điểm khác biệt so với
        luồng JoinRequest.
    end note

    note right of STALE
        Phải tự huỷ, nếu không người
        dùng bấm đồng ý rồi mới biết
        hết chỗ.
    end note
```

### 4.4. Đánh giá

```mermaid
stateDiagram-v2
    [*] --> CHUA_DANH_GIA : dự án chuyển sang HOÀN THÀNH

    CHUA_DANH_GIA --> CHO_MO_KHOA : một phía đã gửi
    CHO_MO_KHOA --> CONG_KHAI : phía còn lại cũng gửi
    CHO_MO_KHOA --> CONG_KHAI : quá 30 ngày, mở một phía
    CHUA_DANH_GIA --> DONG : quá 30 ngày, không ai gửi

    CONG_KHAI --> [*] : hiện trên hồ sơ, tính vào uy tín
    DONG --> [*]

    note right of CHO_MO_KHOA
        Người gửi không thấy đánh giá
        của phía kia — loại bỏ động cơ
        trả đũa.
    end note
```

---

## 5. Sơ đồ hoạt động (activity)

### 5.1. Từ tìm dự án tới vào nhóm

```mermaid
flowchart TD
    Start([Bắt đầu]) --> DangNhap{Đã đăng nhập?}
    DangNhap -->|Chưa| Login[Đăng nhập hoặc đăng ký]
    Login --> HoSo{Hồ sơ đã có kỹ năng?}
    DangNhap -->|Rồi| HoSo

    HoSo -->|Chưa| KhaiKyNang[Khai báo kỹ năng và mức độ]
    KhaiKyNang --> Duyet
    HoSo -->|Rồi| Duyet[Duyệt bảng nhiệm vụ]

    Duyet --> Loc[Lọc theo kỹ năng, loại dự án]
    Loc --> ChonDA{Thấy dự án<br/>phù hợp?}

    ChonDA -->|Không| ChoGoiY[Chờ gợi ý ghép đội tự động]
    ChoGoiY --> NhanGoiY[Nhận thông báo có gợi ý]
    NhanGoiY --> XemDiem[Xem điểm khớp và lý do]
    XemDiem --> DongY{Đồng ý?}
    DongY -->|Không| Duyet
    DongY -->|Có| ChoBenKia{Chủ dự án<br/>đã đồng ý?}
    ChoBenKia -->|Chưa| Cho[Chờ phía kia xác nhận]
    Cho --> ChoBenKia
    ChoBenKia -->|Rồi| VaoNhom

    ChonDA -->|Có| XemChiTiet[Mở chi tiết dự án]
    XemChiTiet --> CoThacMac{Còn thắc mắc?}
    CoThacMac -->|Có| Hoi[Đặt câu hỏi công khai<br/>hoặc nhắn riêng chủ dự án]
    Hoi --> XemChiTiet
    CoThacMac -->|Không| ChonViTri[Chọn vị trí muốn nhận]

    ChonViTri --> VietLoiNhan[Viết lời nhắn]
    VietLoiNhan --> KiemTra{Đủ 30 ký tự?}
    KiemTra -->|Chưa| VietLoiNhan
    KiemTra -->|Rồi| Gui[Gửi yêu cầu]

    Gui --> ChoDuyet[Chờ chủ dự án xử lý]
    ChoDuyet --> KetQua{Kết quả}
    KetQua -->|Từ chối| DocLyDo[Đọc lý do từ chối]
    DocLyDo --> Duyet
    KetQua -->|Duyệt| VaoNhom[Vào phòng tổ đội]

    VaoNhom --> LamViec[Trao đổi và làm dự án]
    LamViec --> Xong{Dự án<br/>hoàn thành?}
    Xong -->|Chưa| LamViec
    Xong -->|Rồi| DanhGia[Đánh giá đồng đội]
    DanhGia --> End([Kết thúc])
```

### 5.2. Chủ dự án xử lý yêu cầu

```mermaid
flowchart TD
    Start([Nhận thông báo<br/>có yêu cầu mới]) --> Mo[Mở trang duyệt yêu cầu]
    Mo --> XemChoTrong[Xem tình trạng chỗ trống<br/>từng vị trí]
    XemChoTrong --> XemHoSo[Xem hồ sơ người gửi:<br/>kỹ năng, uy tín, tỉ lệ phản hồi]
    XemHoSo --> DocLoiNhan[Đọc lời nhắn]

    DocLoiNhan --> KhopKhong{Kỹ năng và<br/>thời gian rảnh<br/>có hợp?}

    KhopKhong -->|Không rõ| NhanTin[Nhắn riêng hỏi thêm]
    NhanTin --> DocLoiNhan

    KhopKhong -->|Không hợp| TuChoi[Bấm Từ chối]
    TuChoi --> NeuLyDo[Nhập lý do bắt buộc]
    NeuLyDo --> GuiTuChoi[Gửi — người kia đọc được lý do]
    GuiTuChoi --> ConNua{Còn yêu cầu<br/>khác?}

    KhopKhong -->|Hợp| ConCho{Vị trí<br/>còn chỗ?}
    ConCho -->|Hết chỗ| ThongBaoHet[Từ chối kèm lý do<br/>vị trí đã đủ]
    ThongBaoHet --> ConNua
    ConCho -->|Còn| Duyet[Bấm Duyệt]

    Duyet --> TaoTV[Hệ thống tạo thành viên,<br/>thêm vào phòng chat,<br/>huỷ gợi ý treo]
    TaoTV --> ChaoNhom[Chào thành viên mới<br/>trong chat nhóm]
    ChaoNhom --> ConNua

    ConNua -->|Còn| XemHoSo
    ConNua -->|Hết| DuNguoi{Mọi vị trí<br/>đã đủ?}
    DuNguoi -->|Chưa| End([Tiếp tục tuyển])
    DuNguoi -->|Rồi| DoiTrangThai[Dự án chuyển sang ĐỦ NGƯỜI]
    DoiTrangThai --> End
```

---

## 6. Sơ đồ kiến trúc và triển khai

### 6.1. Phân lớp và module

```mermaid
flowchart TB
    subgraph Client["Phía người dùng"]
        Web["Trình duyệt<br/>Next.js + TypeScript"]
    end

    subgraph Server["Máy chủ ứng dụng — NestJS"]
        direction TB
        GW["Cổng vào<br/>REST API + WebSocket"]

        subgraph Modules["Các module nghiệp vụ"]
            direction LR
            M1["auth"]
            M2["users"]
            M3["projects"]
            M4["join-requests"]
            M5["matching"]
            M6["messaging"]
            M7["qa"]
            M8["reviews"]
            M9["notifications"]
            M10["billing"]
        end

        Workers["Tiến trình nền<br/>BullMQ worker"]
    end

    subgraph Data["Tầng dữ liệu"]
        PG[("PostgreSQL<br/>dữ liệu chính")]
        RD[("Redis<br/>phiên, pub/sub, hàng đợi")]
        S3[("Lưu trữ tệp<br/>S3-compatible")]
    end

    subgraph Ext["Dịch vụ ngoài"]
        GA["Google OAuth"]
        ML["Dịch vụ email"]
        Pay["Cổng thanh toán"]
    end

    Web -->|HTTPS| GW
    Web <-->|WebSocket| GW
    GW --> Modules

    M1 --> PG
    M2 --> PG
    M3 --> PG
    M4 --> PG
    M5 --> PG
    M6 --> PG
    M7 --> PG
    M8 --> PG
    M9 --> PG
    M10 --> PG

    M6 <-->|pub/sub| RD
    M1 -->|phiên| RD
    Modules -->|đẩy việc| RD
    RD --> Workers
    Workers --> PG

    M2 --> S3
    M1 <--> GA
    Workers --> ML
    M10 <--> Pay
```

**Nguyên tắc giữa các module:** module chỉ gọi nhau qua tầng dịch vụ, **không truy vấn thẳng bảng của module khác**. Nhờ vậy `messaging` (tải thời gian thực cao) và `matching` (tính toán nặng) tách ra chạy riêng được mà không phải viết lại.

### 6.2. Triển khai

```mermaid
flowchart TB
    subgraph Internet
        User["Người dùng"]
    end

    subgraph Edge["Lớp biên"]
        CDN["CDN / Reverse proxy<br/>HTTPS, chống DDoS"]
    end

    subgraph Host["Máy chủ — Docker Compose"]
        direction TB
        C1["Container: web<br/>Next.js"]
        C2["Container: api<br/>NestJS"]
        C3["Container: worker<br/>BullMQ"]
        C4["Container: postgres"]
        C5["Container: redis"]
    end

    subgraph Cloud["Dịch vụ đám mây"]
        R2["Cloudflare R2<br/>ảnh đại diện, tệp"]
        SMTP["Dịch vụ gửi email"]
    end

    Backup[("Sao lưu hằng ngày")]

    User --> CDN
    CDN --> C1
    CDN --> C2
    C1 --> C2
    C2 --> C4
    C2 --> C5
    C3 --> C4
    C3 --> C5
    C5 -.->|hàng đợi| C3
    C2 --> R2
    C3 --> SMTP
    C4 -.-> Backup
```

---

## 7. Sơ đồ lớp (class)

Rút gọn — chỉ các thực thể trung tâm và quan hệ. Danh sách đầy đủ 23 bảng xem [`database-schema.md`](./database-schema.md).

```mermaid
classDiagram
    class User {
        +UUID id
        +string email
        +string name
        +Availability availability
        +int weeklyHours
        +bool matchOptIn
        +dangKy()
        +capNhatHoSo()
        +tinhDiemUyTin() float
    }

    class Skill {
        +UUID id
        +string name
    }

    class UserSkill {
        +int level
    }

    class Project {
        +UUID id
        +string title
        +string description
        +ProjectStatus status
        +datetime deadline
        +dangDuAn()
        +doiTrangThai()
        +conChoTrong() bool
    }

    class ProjectRole {
        +UUID id
        +string title
        +int slotsNeeded
        +int slotsFilled
        +conTrong() bool
    }

    class RoleSkill {
        +int minLevel
        +bool required
    }

    class JoinRequest {
        +UUID id
        +string message
        +JoinStatus status
        +guiYeuCau()
        +duyet()
        +tuChoi(lyDo)
    }

    class MatchSuggestion {
        +UUID id
        +float score
        +json reasons
        +MatchSide userState
        +MatchSide ownerState
        +MatchStatus status
        +datetime expiresAt
        +dongY(phia)
        +tuChoi(phia)
        +kiemTraDuHaiBen() bool
    }

    class ProjectMember {
        +UUID id
        +string roleTitleSnapshot
        +datetime joinedAt
        +datetime leftAt
        +roiNhom()
    }

    class Conversation {
        +UUID id
        +ConversationType type
        +themThanhVien()
    }

    class Message {
        +UUID id
        +string content
        +datetime createdAt
    }

    class Review {
        +UUID id
        +int rating
        +string comment
        +bool daMoKhoa
        +kiemTraDuHaiChieu() bool
    }

    class ProjectQuestion {
        +UUID id
        +string title
        +string content
    }

    class ProjectAnswer {
        +UUID id
        +string content
    }

    class Notification {
        +UUID id
        +NotificationType type
        +json payload
        +string groupKey
        +datetime readAt
        +danhDauDaDoc()
    }

    User "1" -- "0..*" UserSkill
    Skill "1" -- "0..*" UserSkill
    User "1" -- "0..*" Project : sở hữu
    Project "1" -- "1..*" ProjectRole
    ProjectRole "1" -- "0..*" RoleSkill
    Skill "1" -- "0..*" RoleSkill
    Project "1" -- "0..*" JoinRequest
    User "1" -- "0..*" JoinRequest : gửi
    ProjectRole "0..1" -- "0..*" JoinRequest
    Project "1" -- "0..*" MatchSuggestion
    ProjectRole "1" -- "0..*" MatchSuggestion
    User "1" -- "0..*" MatchSuggestion : được gợi ý
    Project "1" -- "0..*" ProjectMember
    User "1" -- "0..*" ProjectMember
    Project "1" -- "0..1" Conversation : phòng chat nhóm
    Conversation "1" -- "0..*" Message
    User "1" -- "0..*" Message : gửi
    Project "1" -- "0..*" Review
    User "1" -- "0..*" Review : viết
    User "1" -- "0..*" Review : nhận
    Project "1" -- "0..*" ProjectQuestion
    ProjectQuestion "1" -- "0..*" ProjectAnswer
    User "1" -- "0..*" Notification : nhận

    JoinRequest ..> ProjectMember : tạo khi duyệt
    MatchSuggestion ..> ProjectMember : tạo khi đủ hai bên
```

**Chú ý hai quan hệ nét đứt ở cuối:** cả `JoinRequest` và `MatchSuggestion` đều dẫn tới việc tạo `ProjectMember`. Đây là hai luồng song song cùng đích — lý do giữ cả hai giải thích ở [mục 9.3 của đặc tả](./specification.md#93-hai-luồng-vào-nhóm-chạy-song-song).

---

## 8. Hành trình người dùng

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
