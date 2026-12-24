# 2. Use case — quan hệ include/extend và đặc tả chi tiết

## 1.4. Chi tiết — Gửi yêu cầu tham gia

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

## 1.5. Chi tiết — Duyệt và từ chối yêu cầu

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

## 1.6. Chi tiết — Thêm thành viên vào nhóm (use case dùng chung)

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

**Vì sao tách riêng một sơ đồ:** đây là use case được **hai luồng khác nhau cùng gọi** — duyệt yêu cầu (D3) và ghép đội thành công (E3). Nếu không tách, 5 bước con phải viết lặp ở hai chỗ, sửa một nơi rất dễ quên nơi còn lại. Năm bước này cũng chính là nội dung của một transaction duy nhất ở [sơ đồ tuần tự 3.1](./03-sequence.md#31-xin-tham-gia-và-được-duyệt).

---

## 1.7. Chi tiết — Ghép đội tự động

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

## 1.8. Chi tiết — Trao đổi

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

## 1.9. Chi tiết — Đánh giá sau hợp tác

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

## 1.10. Đặc tả chi tiết use case trọng tâm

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
