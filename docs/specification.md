# Đặc tả yêu cầu phần mềm

**Dự án:** Bảng Ghép Đội — nền tảng kết nối người cùng làm dự án
**Phiên bản:** v1 (bản đầu tiên, chưa phát hành)
**Cập nhật:** 24/12/2026

Tài liệu này mô tả *hệ thống phải làm được gì* và *vì sao*. Chi tiết kỹ thuật nằm ở các tài liệu riêng:

| Tài liệu | Nội dung |
|---|---|
| [`database-schema.md`](./database-schema.md) | Đặc tả 23 bảng dữ liệu, từng trường và ràng buộc |
| [`database-erd.md`](./database-erd.md) | Sơ đồ quan hệ dữ liệu |
| [`diagrams/`](./diagrams/) | 30 sơ đồ chia theo loại: use case, tuần tự, luồng dữ liệu, trạng thái, hoạt động, kiến trúc, lớp |
| [`matchmaking.md`](./matchmaking.md) | Thuật toán tính điểm ghép đội |
| [`mockups/`](./mockups/) | 18 bản mẫu giao diện + quy ước thiết kế |

---

## 1. Tổng quan

### 1.1. Vấn đề

Sinh viên thường xuyên cần tìm người cùng làm dự án — đồ án môn học, dự án cá nhân để luyện tay nghề, hackathon, đề tài nghiên cứu. Hiện tại việc này diễn ra rời rạc: hỏi trong nhóm chat lớp, đăng lên hội nhóm mạng xã hội, hoặc nhờ bạn bè giới thiệu. Ba vấn đề lặp lại:

1. **Không biết ai đang rảnh và biết làm gì.** Bài đăng tìm người trôi nhanh trong nhóm chat, người có kỹ năng phù hợp thường không nhìn thấy.
2. **Không có cơ sở để tin nhau.** Nhận một người lạ vào nhóm là đánh cược — không biết họ có bỏ giữa chừng không, có làm được việc không.
3. **Kinh nghiệm không tích luỹ.** Làm xong dự án thì mọi thứ tan rã, lần sau tìm người lại bắt đầu từ con số không.

### 1.2. Giải pháp

Một nền tảng nơi dự án và con người đều có hồ sơ công khai, ai cũng duyệt và chủ động kết nối được, và **uy tín được tích luỹ qua đánh giá thật sau mỗi lần hợp tác**.

### 1.3. Phạm vi

**Nền tảng mở, không giới hạn đối tượng.** Hướng ban đầu phục vụ sinh viên làm dự án học thuật, nhưng hệ thống không chặn ai cả: không có trường "bạn có phải sinh viên không", không bắt xác minh email trường. Thông tin trường/ngành là tuỳ chọn, chỉ dùng để lọc và gợi ý.

**Nằm trong phạm vi v1:**
- Hồ sơ cá nhân với kỹ năng và lịch sử hợp tác
- Đăng dự án, mô tả vị trí cần tuyển
- Duyệt và lọc dự án; duyệt và lọc người
- Xin tham gia dự án, chủ dự án duyệt hoặc từ chối
- Ghép đội tự động, hai bên cùng đồng ý thì vào nhóm ngay
- Không gian làm việc tối thiểu cho mỗi dự án: danh sách thành viên + phòng chat nhóm
- Nhắn tin riêng giữa hai người
- Hỏi đáp công khai dưới mỗi dự án
- Đánh giá hai chiều sau khi dự án hoàn thành
- Thông báo trong ứng dụng và qua email
- Gói thành viên trả phí

**Không nằm trong v1** (đã cân nhắc và quyết định hoãn):
- Quản lý công việc chi tiết (bảng Kanban, giao việc, theo dõi tiến độ) — nhóm dùng công cụ sẵn có, nền tảng không cạnh tranh ở mảng này
- Chia sẻ và lưu trữ tệp
- Gọi video, chia sẻ màn hình
- Ứng dụng di động riêng (giao diện web đã tương thích màn hình nhỏ)
- Hàng chờ ghép đội thời gian thực — xem mục 4.5 giải thích lý do
- Dự án có trả công, thuê freelance

---

## 2. Đối tượng người dùng

Hệ thống **không phân vai cứng**. Cùng một tài khoản vừa có thể là chủ dự án này, vừa là thành viên dự án khác, vừa là người ngoài vào trả lời câu hỏi. Vai trò phát sinh theo ngữ cảnh chứ không gán sẵn.

| Vai trò theo ngữ cảnh | Phát sinh khi | Quyền đặc thù |
|---|---|---|
| **Khách** | Chưa đăng nhập | Xem dự án và hồ sơ công khai; không xin tham gia, không nhắn tin |
| **Thành viên** | Đã đăng nhập | Toàn bộ chức năng cơ bản |
| **Chủ dự án** | Tạo một dự án | Sửa dự án, duyệt/từ chối yêu cầu, mời người, đóng tuyển, đánh dấu hoàn thành |
| **Thành viên nhóm** | Được duyệt vào một dự án | Vào phòng chat nhóm, đánh giá đồng đội khi dự án xong |
| **VIP** | Mua gói trả phí | Nới các giới hạn về số lượng (xem mục 8) |
| **Quản trị** | Do hệ thống gán | Xử lý báo cáo vi phạm, quản lý danh mục kỹ năng/tag |

Vai trò hệ thống (`free`, `vip`, `admin`) lưu trong bảng `Role` + `UserRole` thay vì làm enum cứng, để thêm gói mới chỉ cần thêm dữ liệu — xem lý do ở mục 9.1.

---

## 3. Yêu cầu chức năng

Mã quy ước: `FR-<module>-<số>`. Mức độ: **Bắt buộc** (thiếu thì không chạy được), **Nên có** (ảnh hưởng trải nghiệm), **Có thì tốt**.

### 3.1. Tài khoản & xác thực (AUTH)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-AUTH-01 | Đăng ký bằng email + mật khẩu (tối thiểu 8 ký tự) | Bắt buộc |
| FR-AUTH-02 | Đăng ký và đăng nhập bằng Google | Bắt buộc |
| FR-AUTH-03 | Đăng nhập bằng email + mật khẩu, có tuỳ chọn ghi nhớ | Bắt buộc |
| FR-AUTH-04 | Khôi phục mật khẩu qua email | Bắt buộc |
| FR-AUTH-05 | Liên kết / gỡ liên kết tài khoản Google với tài khoản email | Nên có |
| FR-AUTH-06 | Xác thực hai bước | Có thì tốt |
| FR-AUTH-07 | Tạm ẩn tài khoản (dữ liệu giữ nguyên, bật lại được) | Nên có |
| FR-AUTH-08 | Xoá tài khoản vĩnh viễn | Nên có |

**Ghi chú FR-AUTH-08:** Khi xoá tài khoản, các đánh giá người đó **đã viết cho người khác vẫn giữ lại nhưng ẩn danh tính**. Xoá hẳn sẽ làm sai lệch điểm uy tín của người được đánh giá — họ mất sao mà không hiểu vì sao.

### 3.2. Hồ sơ cá nhân (PROF)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-PROF-01 | Khai báo tên hiển thị, ảnh đại diện, giới thiệu bản thân | Bắt buộc |
| FR-PROF-02 | Khai báo trường và ngành học (**không bắt buộc**) | Bắt buộc |
| FR-PROF-03 | Khai báo kỹ năng kèm mức thành thạo 1–5 | Bắt buộc |
| FR-PROF-04 | Khai báo trạng thái tìm nhóm (đang tìm / đang bận / tắt hẳn) và số giờ rảnh mỗi tuần | Bắt buộc |
| FR-PROF-05 | Hồ sơ công khai hiển thị: kỹ năng, lịch sử dự án, đánh giá nhận được, huy hiệu | Bắt buộc |
| FR-PROF-06 | Khi xem hồ sơ người khác, hiển thị **mối liên kết chung** với người xem | Nên có |
| FR-PROF-07 | Khi xem hồ sơ người khác, đánh dấu kỹ năng khớp với vị trí người xem đang tuyển | Nên có |
| FR-PROF-08 | Huy hiệu tự mở khoá theo cột mốc (hoàn thành dự án, số sao, số câu trả lời) | Có thì tốt |
| FR-PROF-09 | Liên kết hồ sơ ngoài (GitHub, portfolio) | Có thì tốt |

**Ghi chú FR-PROF-02:** Trường/ngành là tuỳ chọn vì nền tảng mở cho mọi người, không chỉ sinh viên. Để trống vẫn dùng được mọi chức năng — chỉ là điểm ghép đội với đồ án môn học sẽ thấp hơn.

### 3.3. Dự án (PROJ)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-PROJ-01 | Tạo dự án: tên, mô tả, loại, hạn chót (tuỳ chọn) | Bắt buộc |
| FR-PROJ-02 | Khai báo nhiều vị trí cần tuyển, mỗi vị trí có tên, mô tả, số lượng cần | Bắt buộc |
| FR-PROJ-03 | Mỗi vị trí khai báo kỹ năng yêu cầu kèm mức tối thiểu, đánh dấu bắt buộc hay không | Bắt buộc |
| FR-PROJ-04 | Gắn tối đa 6 thẻ chủ đề cho dự án | Bắt buộc |
| FR-PROJ-05 | Xem trước bài đăng theo đúng hình thức hiển thị trên bảng nhiệm vụ | Nên có |
| FR-PROJ-06 | Lưu nháp trước khi đăng | Nên có |
| FR-PROJ-07 | Sửa dự án sau khi đăng | Bắt buộc |
| FR-PROJ-08 | Đổi trạng thái: đang tuyển → đủ người → hoàn thành → lưu trữ | Bắt buộc |
| FR-PROJ-09 | Trang chi tiết dự án hiển thị mô tả, vị trí còn trống, thành viên hiện tại, hỏi đáp | Bắt buộc |

### 3.4. Tìm kiếm & duyệt (FIND)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-FIND-01 | Duyệt danh sách dự án đang tuyển | Bắt buộc |
| FR-FIND-02 | Lọc dự án theo loại, kỹ năng, thẻ chủ đề, trạng thái | Bắt buộc |
| FR-FIND-03 | Duyệt danh sách thành viên | Bắt buộc |
| FR-FIND-04 | Lọc người theo kỹ năng (phải có **đủ** các kỹ năng đã chọn), trường, ngành, trạng thái tìm nhóm | Bắt buộc |
| FR-FIND-05 | Tìm kiếm theo từ khoá trên tên dự án, tên người, kỹ năng | Bắt buộc |
| FR-FIND-06 | Sắp xếp kết quả theo: mới nhất, đánh giá cao nhất, nhiều dự án nhất | Nên có |
| FR-FIND-07 | Gợi ý dự án và người phù hợp trên trang chủ | Nên có |

### 3.5. Tham gia dự án (JOIN)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-JOIN-01 | Gửi yêu cầu tham gia, chọn vị trí muốn nhận (hoặc để chủ dự án tự xếp) | Bắt buộc |
| FR-JOIN-02 | Lời nhắn kèm yêu cầu **tối thiểu 30 ký tự** | Bắt buộc |
| FR-JOIN-03 | Mỗi dự án chỉ có một yêu cầu đang chờ từ cùng một người | Bắt buộc |
| FR-JOIN-04 | Huỷ yêu cầu trước khi được duyệt | Bắt buộc |
| FR-JOIN-05 | Chủ dự án xem danh sách yêu cầu kèm hồ sơ và kỹ năng khớp | Bắt buộc |
| FR-JOIN-06 | Chủ dự án duyệt → tự động thành thành viên, vào phòng chat nhóm | Bắt buộc |
| FR-JOIN-07 | Chủ dự án từ chối **bắt buộc kèm lý do**, người gửi đọc được | Bắt buộc |
| FR-JOIN-08 | Hoàn tác quyết định vừa đưa ra | Nên có |
| FR-JOIN-09 | Chủ dự án mời thẳng một người vào dự án | Nên có |
| FR-JOIN-10 | Thành viên rời nhóm | Nên có |

**Ghi chú FR-JOIN-02:** Bắt tối thiểu 30 ký tự để chặn những yêu cầu kiểu "cho em xin vào ạ" — chủ dự án không có gì để đánh giá, buộc phải từ chối hoặc đoán mò.

**Ghi chú FR-JOIN-07:** Bắt buộc nêu lý do vì từ chối im lặng là trải nghiệm tệ nhất với người xin tham gia. Họ không biết mình thiếu gì để lần sau làm tốt hơn.

### 3.6. Ghép đội tự động (MATCH)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-MATCH-01 | Hệ thống tự tính điểm khớp giữa người và vị trí trống, tạo gợi ý khi điểm ≥ 55 | Bắt buộc |
| FR-MATCH-02 | Gợi ý hiển thị **điểm khớp và lý do cụ thể**, kể cả lý do bị trừ điểm | Bắt buộc |
| FR-MATCH-03 | Cả hai phía đều phải bấm đồng ý; **chỉ khi đủ hai bên mới tự động tạo thành viên** | Bắt buộc |
| FR-MATCH-04 | Một phía từ chối thì gợi ý kết thúc ngay | Bắt buộc |
| FR-MATCH-05 | Gợi ý hết hạn sau 7 ngày không ai phản hồi | Bắt buộc |
| FR-MATCH-06 | Tự huỷ gợi ý khi vị trí đã đủ người qua luồng khác | Bắt buộc |
| FR-MATCH-07 | Người dùng tắt hoàn toàn tính năng gợi ý | Bắt buộc |
| FR-MATCH-08 | Xem chi tiết điểm từng thành phần | Có thì tốt |

Công thức tính điểm và cách xử lý người mới: xem [`matchmaking.md`](./matchmaking.md).

### 3.7. Trao đổi (COMM)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-COMM-01 | Mỗi dự án có một phòng chat nhóm, chỉ thành viên thấy | Bắt buộc |
| FR-COMM-02 | Nhắn tin riêng giữa hai người | Bắt buộc |
| FR-COMM-03 | Hộp thư gộp cả chat nhóm và nhắn riêng, lọc theo loại | Bắt buộc |
| FR-COMM-04 | Đếm tin chưa đọc, hiển thị trên biểu tượng ở thanh điều hướng | Bắt buộc |
| FR-COMM-05 | Tin nhắn mới hiện ngay không cần tải lại trang | Bắt buộc |
| FR-COMM-06 | Chỉ báo "đang soạn tin" | Có thì tốt |
| FR-COMM-07 | Danh sách thành viên hiển thị trạng thái trực tuyến | Có thì tốt |

**Ghi chú FR-COMM-01 và 02:** Hai loại này dùng chung một mô hình `Conversation` thay vì hai hệ thống riêng — chi tiết lý do ở mục 9.2.

### 3.8. Hỏi đáp công khai (QA)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-QA-01 | Đặt câu hỏi công khai dưới mỗi dự án | Bắt buộc |
| FR-QA-02 | **Bất kỳ ai** trả lời được, không chỉ thành viên dự án | Bắt buộc |
| FR-QA-03 | Câu trả lời của chủ dự án có nhãn riêng | Nên có |
| FR-QA-04 | Số câu trả lời tính vào hồ sơ người trả lời | Nên có |
| FR-QA-05 | Đánh dấu câu trả lời hữu ích nhất | Có thì tốt |

**Ghi chú FR-QA-02:** Đây là điểm phân biệt với chat nhóm. Mục tiêu là người gặp vấn đề hỏi công khai, cộng đồng rộng hơn vào giúp — người trả lời tích luỹ uy tín, người đọc sau học được từ cách nhóm khác gỡ rối.

### 3.9. Đánh giá (REV)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-REV-01 | Khi dự án hoàn thành, thành viên đánh giá lẫn nhau | Bắt buộc |
| FR-REV-02 | Đánh giá gồm số sao 1–5, nhãn điểm nổi bật, nhận xét bằng chữ | Bắt buộc |
| FR-REV-03 | **Hai bên chỉ thấy đánh giá của nhau sau khi cùng gửi** | Bắt buộc |
| FR-REV-04 | Mỗi người chỉ đánh giá một người một lần trong một dự án | Bắt buộc |
| FR-REV-05 | Không tự đánh giá chính mình | Bắt buộc |
| FR-REV-06 | Đánh giá đã gửi không sửa được | Bắt buộc |
| FR-REV-07 | Đóng quyền đánh giá sau 30 ngày kể từ khi dự án hoàn thành | Nên có |
| FR-REV-08 | Chỉ đánh giá được người đã thực sự cùng nhóm (`ProjectMember` có thật) | Bắt buộc |

**Ghi chú FR-REV-03:** Giấu kín tới khi cả hai cùng gửi để tránh việc đọc trước rồi trả đũa. Nếu thấy người kia cho 3 sao thì khó mà còn viết nhận xét trung thực.

**Ghi chú FR-REV-08:** Ràng buộc này là cốt lõi chống đánh giá ảo — không thể lập tài khoản phụ rồi tự tăng sao cho nhau mà không thực sự làm dự án chung.

### 3.10. Thông báo (NOTI)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-NOTI-01 | Thông báo trong ứng dụng cho các sự kiện ở mục 3.10.1 | Bắt buộc |
| FR-NOTI-02 | Tách riêng nhóm "việc cần xử lý" khỏi nhóm "chỉ để biết" | Nên có |
| FR-NOTI-03 | Nút hành động ngay trong dòng thông báo (duyệt, đồng ý ghép đội) | Nên có |
| FR-NOTI-04 | Gộp nhiều sự kiện cùng loại thành một dòng | Nên có |
| FR-NOTI-05 | Đánh dấu đã đọc từng cái hoặc tất cả | Bắt buộc |
| FR-NOTI-06 | Bật/tắt thông báo email theo từng loại | Nên có |
| FR-NOTI-07 | Tự xoá thông báo cũ hơn 30 ngày | Nên có |

#### 3.10.1. Các sự kiện sinh thông báo

Có người xin tham gia · yêu cầu được duyệt · yêu cầu bị từ chối · có gợi ý ghép đội mới · phía kia đã đồng ý ghép đội · ghép đội thành công · tin nhắn mới · có người trả lời câu hỏi · nhận đánh giá · dự án hoàn thành (nhắc viết đánh giá) · thành viên vào/rời nhóm.

### 3.11. Gói thành viên (PLAN)

| Mã | Yêu cầu | Mức |
|---|---|---|
| FR-PLAN-01 | Gói miễn phí dùng được mọi chức năng cốt lõi, không giới hạn thời gian | Bắt buộc |
| FR-PLAN-02 | Gói VIP nới giới hạn số lượng (xem mục 8) | Nên có |
| FR-PLAN-03 | Thanh toán theo tháng hoặc theo năm | Nên có |
| FR-PLAN-04 | Hoàn tiền trong 7 ngày đầu | Nên có |
| FR-PLAN-05 | Hết hạn VIP không xoá dữ liệu, chỉ áp lại giới hạn | Bắt buộc |
| FR-PLAN-06 | Gói cho tổ chức (CLB, khoa) | Có thì tốt |

---

## 4. Luồng nghiệp vụ chính

### 4.1. Chủ động xin tham gia

```
Người dùng duyệt bảng nhiệm vụ
  → mở chi tiết dự án, đọc mô tả và hỏi đáp
  → (tuỳ chọn) đặt câu hỏi hoặc nhắn riêng cho chủ dự án
  → gửi yêu cầu tham gia: chọn vị trí + viết lời nhắn ≥ 30 ký tự
      ↓
Chủ dự án nhận thông báo
  → xem hồ sơ, kỹ năng khớp, lời nhắn
  → DUYỆT  → tạo ProjectMember, slotsFilled += 1, thêm vào phòng chat nhóm
  → TỪ CHỐI → bắt buộc nêu lý do, gửi về cho người xin
```

### 4.2. Ghép đội tự động

```
Hệ thống tính điểm (khi có dự án mới / người dùng đổi kỹ năng / quét hằng đêm)
  → điểm ≥ 55 thì tạo MatchSuggestion, thông báo cho CẢ HAI phía
      ↓
  ┌── người dùng đồng ý ──┐
  │                       ├── đủ hai bên → MATCHED
  └── chủ dự án đồng ý ───┘        → tự động tạo ProjectMember
                                   → thêm vào phòng chat nhóm
                                   → báo cả nhóm
  một bên từ chối → DECLINED (kết thúc ngay)
  quá 7 ngày      → EXPIRED
  vị trí đã đủ    → STALE (tự huỷ)
```

### 4.3. Vòng đời một dự án

```
ĐANG TUYỂN ──(đủ người)──> ĐỦ NGƯỜI ──(xong việc)──> HOÀN THÀNH ──> LƯU TRỮ
     │                                                     │
     └──(chủ dự án đóng sớm)──> LƯU TRỮ                    └──> mở quyền đánh giá (30 ngày)
```

### 4.4. Đánh giá hai chiều

```
Dự án chuyển sang HOÀN THÀNH
  → mọi thành viên nhận thông báo nhắc đánh giá
  → mỗi người chấm sao + nhận xét cho từng đồng đội
  → đánh giá ở trạng thái CHỜ, chưa ai thấy
      ↓
  cả hai phía cùng gửi → cùng lúc mở khoá, hiện công khai trên hồ sơ
  quá 30 ngày          → đóng quyền, đánh giá một phía vẫn hiển thị
```

### 4.5. Vì sao không làm hàng chờ ghép đội thời gian thực

Phương án "bấm Tìm trận rồi đợi hệ thống ghép" giống game nghe hấp dẫn nhưng **chỉ hoạt động khi lượng người dùng đủ lớn**. Giai đoạn đầu chỉ có vài chục người, bấm xong không ai ghép được — trải nghiệm tệ hơn là không có tính năng.

Nên v1 làm **gợi ý liên tục**: hệ thống tính sẵn theo định kỳ, gợi ý hiện trên trang chủ và trang ghép đội. Mô hình dữ liệu đã chừa chỗ để bật chế độ hàng chờ sau — chỉ cần thêm `User.matchQueueJoinedAt` và một worker gom cặp, không phải sửa lại bảng.

---

## 5. Quy tắc nghiệp vụ

| Mã | Quy tắc |
|---|---|
| BR-01 | Một người chỉ có **một yêu cầu đang chờ** cho mỗi dự án |
| BR-02 | Không xin tham gia dự án mình đã là thành viên |
| BR-03 | Không xin vào vị trí đã đủ người |
| BR-04 | `slotsFilled` không bao giờ vượt `slotsNeeded` |
| BR-05 | Dự án chuyển sang ĐỦ NGƯỜI khi mọi vị trí đều đủ |
| BR-06 | Chỉ đánh giá người đã thực sự cùng nhóm trong dự án đó |
| BR-07 | Không tự đánh giá chính mình |
| BR-08 | Đánh giá chỉ hiện sau khi cả hai phía cùng gửi, hoặc sau 30 ngày |
| BR-09 | Gợi ý ghép đội chỉ tạo khi điểm ≥ 55 |
| BR-10 | Không gợi ý cho người đã tắt tính năng hoặc đang ở trạng thái tắt hẳn |
| BR-11 | Không gợi ý lại cặp đã từ chối trong vòng 30 ngày |
| BR-12 | Thành viên phòng chat nhóm phải khớp với danh sách thành viên đang hoạt động |
| BR-13 | Mỗi dự án có đúng một hội thoại nhóm, tạo tự động khi tạo dự án |
| BR-14 | Hội thoại riêng giữa hai người là duy nhất, không tạo trùng |
| BR-15 | Chủ dự án không rời nhóm; muốn rời phải chuyển quyền hoặc đóng dự án |
| BR-16 | Xoá tài khoản thì đánh giá đã viết cho người khác được giữ lại dạng ẩn danh |
| BR-17 | **Gói thành viên không nằm trong công thức tính điểm ghép đội** |

---

## 6. Yêu cầu phi chức năng

### 6.1. Hiệu năng

| Mã | Yêu cầu |
|---|---|
| NFR-PERF-01 | Trang danh sách (bảng nhiệm vụ, tìm đồng đội) tải xong dưới 2 giây với 10.000 bản ghi |
| NFR-PERF-02 | Tin nhắn hiện ở máy người nhận dưới 1 giây |
| NFR-PERF-03 | Tính điểm ghép đội chạy ở tiến trình nền, không chặn thao tác người dùng |
| NFR-PERF-04 | Danh sách dài phải phân trang hoặc tải dần, không trả toàn bộ một lần |

### 6.2. Bảo mật

| Mã | Yêu cầu |
|---|---|
| NFR-SEC-01 | Mật khẩu băm bằng thuật toán chuyên dụng (bcrypt/argon2), không bao giờ lưu dạng thô |
| NFR-SEC-02 | Mọi kết nối qua HTTPS; TLS kết thúc ở Nginx, HTTP cổng 80 chuyển hướng 301 sang HTTPS |
| NFR-SEC-03 | Kiểm tra quyền ở **phía máy chủ** cho mọi thao tác, không tin dữ liệu từ trình duyệt |
| NFR-SEC-04 | Giới hạn tần suất với đăng nhập, gửi yêu cầu tham gia, gửi tin nhắn — chặn ở Nginx trước, tầng ứng dụng chặn lần hai |
| NFR-SEC-05 | Chống XSS: thoát ký tự cho mọi nội dung người dùng nhập (mô tả, tin nhắn, nhận xét) |
| NFR-SEC-06 | Nội dung riêng tư (chat nhóm, nhắn riêng) chỉ người trong hội thoại đọc được |
| NFR-SEC-07 | Không lộ email người dùng cho người khác qua giao diện hay API |

### 6.3. Khả năng tiếp cận

| Mã | Yêu cầu |
|---|---|
| NFR-A11Y-01 | Thao tác được hoàn toàn bằng bàn phím, có viền focus thấy rõ |
| NFR-A11Y-02 | Tương phản chữ/nền đạt chuẩn WCAG AA |
| NFR-A11Y-03 | Mọi hiệu ứng chuyển động tự tắt khi người dùng bật chế độ giảm chuyển động |
| NFR-A11Y-04 | Ảnh và biểu tượng mang nghĩa đều có nhãn mô tả |
| NFR-A11Y-05 | Trạng thái không chỉ phân biệt bằng màu (kèm chữ hoặc hình dạng) |

### 6.4. Giao diện & ngôn ngữ

| Mã | Yêu cầu |
|---|---|
| NFR-UI-01 | Toàn bộ giao diện bằng tiếng Việt |
| NFR-UI-02 | Hoạt động tốt trên màn hình từ 360px trở lên |
| NFR-UI-03 | Chỉ có giao diện sáng, không làm chế độ tối |
| NFR-UI-04 | Tuân thủ bộ nhận diện trong [`mockups/README.md`](./mockups/README.md) |

### 6.5. Vận hành

| Mã | Yêu cầu |
|---|---|
| NFR-OPS-01 | Sao lưu cơ sở dữ liệu hằng ngày |
| NFR-OPS-02 | Ghi log lỗi phía máy chủ kèm ngữ cảnh đủ để tìm nguyên nhân |
| NFR-OPS-03 | Biến môi trường và khoá bí mật không nằm trong mã nguồn |
| NFR-OPS-04 | Chạy được bằng Docker để môi trường phát triển giống môi trường thật |
| NFR-OPS-05 | Chỉ container Nginx phơi cổng ra Internet; postgres, redis, worker không lộ cổng |
| NFR-OPS-06 | Chứng chỉ TLS tự gia hạn, không cần nạp lại ứng dụng |
| NFR-OPS-07 | Có endpoint `/api/v1/health` kiểm tra thật kết nối Postgres và Redis, không chỉ trả 200 suông |
| NFR-OPS-08 | Mỗi container khai báo `healthcheck`; container không khoẻ thì tự khởi động lại |
| NFR-OPS-09 | Khi chạy nhiều bản sao, cân bằng tải dùng `least_conn` vì WebSocket giữ kết nối lâu |

---

## 7. Kiến trúc hệ thống

### 7.1. Công nghệ

> **Quy mô triển khai ban đầu: một máy chủ duy nhất.** Mọi thành phần chạy chung trên một máy qua Docker Compose. Hệ thống được thiết kế để nhân bản lên nhiều máy về sau mà không phải viết lại — lộ trình bốn chặng ở [`diagrams/07-architecture.md` mục 7.3](./diagrams/07-architecture.md#73-lộ-trình-mở-rộng-quy-mô).


| Tầng | Lựa chọn | Lý do |
|---|---|---|
| Giao diện | Next.js + TypeScript | Kết xuất phía máy chủ giúp trang dự án công khai lên được kết quả tìm kiếm |
| Máy chủ | NestJS + TypeScript | Cấu trúc module rõ sẵn, dễ tách thành dịch vụ riêng sau |
| Cơ sở dữ liệu | PostgreSQL + Prisma | Dữ liệu quan hệ rõ ràng; tìm kiếm toàn văn có sẵn, đủ cho giai đoạn đầu |
| Thời gian thực | Socket.IO + Redis | Redis pub/sub để chạy nhiều tiến trình mà không đổi mã |
| Hàng đợi công việc | BullMQ + Redis | Tính điểm ghép đội, gửi email chạy nền |
| Lưu trữ tệp | S3-compatible (Cloudflare R2) | Rẻ, không khoá vào một nhà cung cấp |
| Cổng vào | Nginx | Kết thúc TLS, định tuyến `/` · `/api` · `/socket.io` về một tên miền nên không phát sinh CORS; giới hạn tần suất ngay ở biên |
| Triển khai | Docker Compose | Môi trường đồng nhất; chỉ Nginx mở cổng ra ngoài, các container khác chỉ nói chuyện trong mạng nội bộ |

### 7.2. Phân chia module

Một khối mã duy nhất nhưng chia module rõ ràng, mỗi module chỉ gọi module khác qua tầng dịch vụ, **không truy cập thẳng bảng của nhau**:

```
auth/           đăng ký, đăng nhập, OAuth, phiên làm việc
users/          hồ sơ, kỹ năng, trạng thái tìm nhóm
projects/       dự án, vị trí tuyển, thẻ chủ đề, tìm kiếm
join-requests/  yêu cầu tham gia, duyệt/từ chối, thành viên
matching/       tính điểm, tạo và xử lý gợi ý ghép đội
messaging/      hội thoại, tin nhắn, cổng thời gian thực
qa/             hỏi đáp công khai
reviews/        đánh giá sau hợp tác, tính uy tín
notifications/  sinh và gửi thông báo
billing/        gói thành viên, thanh toán
```

Phần dễ tách ra chạy riêng trước nhất là `messaging` (tải thời gian thực cao nhất) và `matching` (tính toán nặng, chạy nền).

### 7.3. Thiết kế API (phác thảo)

REST, tiền tố `/api/v1`. Mọi endpoint cần đăng nhập trừ khi ghi rõ công khai.

| Nhóm | Endpoint tiêu biểu |
|---|---|
| Xác thực | `POST /auth/register` · `POST /auth/login` · `POST /auth/google` · `POST /auth/forgot-password` |
| Hồ sơ | `GET /users/:id` (công khai) · `PATCH /users/me` · `PUT /users/me/skills` |
| Dự án | `GET /projects` (công khai, có lọc) · `POST /projects` · `PATCH /projects/:id` · `GET /projects/:id` (công khai) |
| Vị trí | `POST /projects/:id/roles` · `PATCH /roles/:id` · `DELETE /roles/:id` |
| Yêu cầu | `POST /projects/:id/join-requests` · `GET /projects/:id/join-requests` · `PATCH /join-requests/:id` |
| Ghép đội | `GET /matches` · `PATCH /matches/:id` (đồng ý / từ chối) |
| Tin nhắn | `GET /conversations` · `GET /conversations/:id/messages` · `POST /conversations/:id/messages` |
| Hỏi đáp | `POST /projects/:id/questions` · `POST /questions/:id/answers` |
| Đánh giá | `GET /projects/:id/reviewable` · `POST /projects/:id/reviews` |
| Thông báo | `GET /notifications` · `PATCH /notifications/:id/read` · `POST /notifications/read-all` |

Sự kiện thời gian thực qua WebSocket: `message:new`, `message:typing`, `notification:new`, `match:updated`.

---

## 8. Giới hạn theo gói

| Hạng mục | Miễn phí | VIP | CLB & Khoa |
|---|---|---|---|
| Dự án đăng cùng lúc | 3 | không giới hạn | không giới hạn |
| Yêu cầu tham gia mỗi tháng | 5 | không giới hạn | không giới hạn |
| Gợi ý ghép đội cùng lúc | 5 | 15 | 15 |
| Chat, hỏi đáp, đánh giá | đầy đủ | đầy đủ | đầy đủ |
| Xem ai ghé hồ sơ | không | 30 ngày | 30 ngày |
| Đẩy dự án lên đầu bảng | không | 1/tuần | 3/tuần |
| Trang riêng cho tổ chức | không | không | có |

**Nguyên tắc tính phí** (cam kết với người dùng, không chỉ là tiếp thị):

1. Không mua được điểm khớp — trả phí cho nhiều gợi ý hơn, không làm điểm khớp cao lên.
2. Không mua được uy tín — sao chỉ đến từ người đã làm việc thật, không trả tiền để tăng sao hay xoá đánh giá xấu.
3. Không chặn tính năng cốt lõi — tìm dự án, xin tham gia, chat, hỏi đáp, đánh giá miễn phí vĩnh viễn.
4. Không ưu tiên người trả phí trong gợi ý — quy tắc BR-17.

Nếu bán được thứ tự ưu tiên thì toàn bộ hệ thống uy tín mất giá trị, mà uy tín chính là thứ khiến nền tảng này đáng dùng.

---

## 9. Những quyết định thiết kế đáng ghi lại

Phần này giải thích *vì sao* chọn như vậy, để người đọc sau không sửa ngược lại mà không biết lý do.

### 9.1. Danh mục mở tách thành bảng, trạng thái quy trình giữ enum

Trường, ngành, kỹ năng, thẻ chủ đề, loại dự án, gói thành viên → tách thành bảng riêng. Thêm giá trị mới chỉ cần thêm dữ liệu, không sửa mã, không chạy migration.

Trạng thái dự án và trạng thái yêu cầu → giữ enum. Mỗi trạng thái gắn với logic xử lý cụ thể trong mã (điều kiện chuyển trạng thái, kiểm tra hợp lệ), nên thêm trạng thái mới **bắt buộc** phải sửa mã — tách bảng chỉ tạo ảo giác linh hoạt.

### 9.2. Nhắn tin gộp vào một mô hình hội thoại

Thiết kế đầu tiên gắn tin nhắn thẳng vào dự án, chỉ có chat nhóm. Khi thêm nhắn riêng, có hai lựa chọn: thêm bảng `DirectMessage` riêng, hoặc gộp cả hai vào `Conversation`.

Chọn gộp vì nếu tách thì phải làm **hai luồng song song**: hai hộp thư, hai cách đếm tin chưa đọc, hai giao diện, hai chỗ xử lý thời gian thực. Gộp lại thì chat nhóm chỉ là hội thoại có gắn dự án, nhắn riêng là hội thoại hai người không gắn dự án — một hệ thống duy nhất, và muốn thêm nhóm chat không thuộc dự án nào cũng không phải sửa gì.

### 9.3. Hai luồng vào nhóm chạy song song

`JoinRequest` (người dùng chủ động, một chiều, chủ dự án duyệt) và `MatchSuggestion` (hệ thống gợi ý, hai chiều, cả hai đồng ý) **không thay thế nhau**. Người chủ động tự tìm vẫn dùng luồng đầu; người lười tìm thì để hệ thống gợi ý. Giữ cả hai nên cần quy tắc BR-11 và trạng thái `STALE` để hai luồng không giẫm chân nhau.

### 9.4. Người mới không bị chôn vùi trong thuật toán

Nếu tính uy tín của người chưa có dự án nào là 0 thì họ không bao giờ được gợi ý → không có dự án → mãi là 0. Nên dùng trung bình toàn hệ thống làm điểm khởi đầu rồi dịch dần về điểm thật sau 3 dự án.

Đây là chỗ nhiều hệ thống gợi ý mắc lỗi "giàu càng giàu": vài người có đánh giá tốt chiếm hết gợi ý, người mới vô hình. Với nền tảng mới ít người dùng, lỗi này đủ để giết sản phẩm.

### 9.5. Minh bạch lý do, kể cả lý do xấu

Gợi ý ghép đội luôn hiện vì sao khớp **và vì sao bị trừ điểm** ("deadline gấp, trùng tuần bạn đang bận"). Người dùng không tin một hệ thống xếp đặt họ mà không giải thích — mà không tin thì không bấm đồng ý, tính năng vô dụng.

---

## 10. Tiêu chí hoàn thành v1

Coi như xong khi một người dùng mới làm trọn được chuỗi sau mà không cần hướng dẫn:

1. Đăng ký, điền hồ sơ, khai kỹ năng
2. Duyệt bảng nhiệm vụ, lọc theo kỹ năng của mình
3. Đặt câu hỏi dưới một dự án và nhận được trả lời
4. Gửi yêu cầu tham gia kèm lời nhắn
5. Được duyệt, vào phòng chat nhóm, trao đổi với cả nhóm
6. Nhắn riêng cho một thành viên
7. Dự án hoàn thành, đánh giá đồng đội và nhận đánh giá
8. Đăng dự án của riêng mình, duyệt yêu cầu của người khác
9. Nhận gợi ý ghép đội và vào nhóm qua luồng đó

Song song: không lỗi chặn luồng, thao tác được bằng bàn phím, hiển thị đúng trên màn hình 360px.
