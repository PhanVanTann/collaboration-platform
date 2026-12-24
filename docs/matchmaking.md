# Ghép đội tự động (Matchmaking)

Tính năng: hệ thống tự tìm người phù hợp với dự án đang tuyển, gửi lời mời cho cả hai phía. **Chỉ khi cả chủ dự án và người được gợi ý cùng đồng ý thì mới tự động thành thành viên nhóm.**

Khác với luồng `JoinRequest` sẵn có:

| | JoinRequest (đã có) | Match (mới) |
|---|---|---|
| Ai khởi xướng | Người dùng tự tìm và xin vào | Hệ thống tự gợi ý |
| Chiều đồng ý | Một chiều — chủ dự án duyệt | Hai chiều — cả hai phải đồng ý |
| Khi thành công | Chủ dự án bấm duyệt → vào nhóm | Cả hai đồng ý → **tự động** vào nhóm |

Hai luồng chạy song song, không thay thế nhau. Người chủ động vẫn dùng JoinRequest; người lười tìm thì để hệ thống gợi ý.

---

## 1. Vì sao chọn gợi ý liên tục thay vì hàng chờ

Hàng chờ kiểu game ("bấm Tìm trận rồi đợi") chỉ hoạt động khi lượng người dùng đủ lớn — nếu chỉ có vài chục người online thì bấm xong không ai ghép được, trải nghiệm tệ hơn là không có.

Nên v1 làm **gợi ý liên tục**: hệ thống tính sẵn theo định kỳ, gợi ý hiện trên trang chủ và trang ghép đội. Schema dưới đây đã chừa sẵn chỗ để bật chế độ hàng chờ sau (chỉ cần thêm `User.matchQueueJoinedAt` và một worker gom cặp theo thời gian thực), không phải sửa lại bảng.

---

## 2. Lỗ hổng schema mà tính năng này lộ ra

Ba thứ các bản mẫu giao diện đã vẽ nhưng schema chưa có — bắt buộc phải bổ sung thì mới tính điểm khớp được:

### 2.1. `UserSkill.level` — mức độ thành thạo

Trang hồ sơ hiển thị mỗi kỹ năng 5 ô mức độ, nhưng bảng `UserSkill` hiện chỉ có `(userId, skillId)`. Không có mức độ thì không phân biệt được người mới học React với người làm 3 năm.

```prisma
model UserSkill {
  userId   String
  skillId  String
  level    Int      // 1–5, người dùng tự đánh giá
  @@id([userId, skillId])
}
```

### 2.2. `RoleSkill` — vị trí cần kỹ năng gì

`ProjectRole` hiện chỉ có `title` và `description` dạng văn bản tự do. Muốn so khớp kỹ năng với vị trí thì vị trí phải khai báo kỹ năng yêu cầu dưới dạng dữ liệu, không thể đoán từ chữ "Frontend Developer".

```prisma
model RoleSkill {
  roleId   String
  skillId  String
  minLevel Int      @default(1)   // mức tối thiểu mong muốn
  required Boolean  @default(true) // false = biết thì tốt, không bắt buộc
  @@id([roleId, skillId])
}
```

### 2.3. `User.availability` — đang tìm nhóm hay đang bận

Trang tìm đồng đội đã hiển thị nhãn "Đang tìm nhóm" / "Đang bận" nhưng schema chưa có. Không có field này thì hệ thống sẽ gợi ý cả những người đang kín lịch, gây phiền và làm giảm tỉ lệ đồng ý.

```prisma
enum Availability { LOOKING, BUSY, CLOSED }

model User {
  // …
  availability      Availability @default(LOOKING)
  weeklyHours       Int?         // số giờ rảnh mỗi tuần, optional
  matchOptIn        Boolean      @default(true)  // có muốn nhận gợi ý không
}
```

`CLOSED` = tắt hẳn, không xuất hiện trong gợi ý lẫn tìm kiếm.

---

## 3. Bảng mới: `MatchSuggestion`

Một gợi ý ghép giữa **một người** và **một vị trí trống của một dự án**, với trạng thái đồng ý của từng phía.

```prisma
enum MatchSide   { PENDING, ACCEPTED, DECLINED }
enum MatchStatus { OPEN, MATCHED, DECLINED, EXPIRED, STALE }

model MatchSuggestion {
  id          String      @id @default(uuid())
  projectId   String
  project     Project     @relation(fields: [projectId], references: [id])
  roleId      String
  role        ProjectRole @relation(fields: [roleId], references: [id])
  userId      String
  user        User        @relation(fields: [userId], references: [id])

  score       Float                    // 0–100, điểm khớp lúc tính
  reasons     Json                     // vì sao khớp, để hiển thị cho người dùng
  breakdown   Json                     // điểm từng thành phần, để gỡ lỗi thuật toán

  userState   MatchSide   @default(PENDING)
  ownerState  MatchSide   @default(PENDING)
  status      MatchStatus @default(OPEN)

  expiresAt   DateTime                 // mặc định 7 ngày
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  @@unique([projectId, roleId, userId])
  @@index([userId, status])
  @@index([projectId, status])
}
```

**Vì sao lưu cả `reasons` và `breakdown`:** `reasons` là câu chữ hiển thị cho người dùng ("khớp 3/4 kỹ năng", "cùng ngành CNTT") — minh bạch thì người ta mới tin mà bấm đồng ý. `breakdown` là điểm thô từng thành phần, dùng để chỉnh trọng số sau này mà không phải tính lại từ đầu.

**Vì sao lưu `score` thay vì tính lại khi hiển thị:** điểm phụ thuộc trạng thái tại thời điểm tính (dự án còn mấy chỗ, người dùng có bận không). Lưu lại để biết vì sao hệ thống từng gợi ý như vậy.

### Vòng đời

```
         ┌─────────────── OPEN ───────────────┐
         │   userState / ownerState: PENDING  │
         └────────────────┬───────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
   một bên DECLINED   cả hai ACCEPTED   quá expiresAt
        │                 │                 │
        ▼                 ▼                 ▼
    DECLINED           MATCHED           EXPIRED
                          │
                          ▼
            tự động tạo ProjectMember
            + slotsFilled += 1
            + thêm vào Conversation của nhóm
            + gửi thông báo cho cả nhóm
```

Trạng thái `STALE`: vị trí đã đủ người do luồng khác (JoinRequest được duyệt trước) → gợi ý còn treo phải tự huỷ, không để người dùng bấm đồng ý rồi mới báo "hết chỗ".

---

## 4. Thuật toán tính điểm khớp

Điểm tổng từ 0–100, là tổng có trọng số của 5 thành phần. Trọng số lưu trong cấu hình để chỉnh được mà không cần sửa code.

```
score = 40·S + 15·A + 15·T + 20·R + 10·G  −  penalties
```

### 4.1. S — Khớp kỹ năng (trọng số 40)

Thành phần quan trọng nhất. Tính theo mức độ phủ kỹ năng mà vị trí yêu cầu:

```
Với mỗi kỹ năng k mà vị trí yêu cầu:
    userLevel  = mức của người dùng với k (0 nếu không có)
    minLevel   = mức tối thiểu vị trí mong muốn
    cover(k)   = min(userLevel / minLevel, 1)        // tối đa 1, không thưởng thừa

S = ( Σ cover(k) · weight(k) ) / ( Σ weight(k) )
    với weight(k) = 1.0 nếu required = true, 0.4 nếu chỉ là "biết thì tốt"
```

Nếu vị trí không khai báo kỹ năng nào (`RoleSkill` rỗng), S lấy theo độ trùng giữa kỹ năng người dùng và tag của dự án, để vị trí viết sơ sài vẫn ghép được.

### 4.2. A — Gần nhau về học vụ (trọng số 15)

```
cùng trường VÀ cùng ngành  → 1.0
cùng trường, khác ngành    → 0.7
khác trường, cùng ngành    → 0.5
khác cả hai                → 0.2
thiếu dữ liệu (null)       → 0.4   // không phạt người chưa điền
```

**Trọng số này nhân thêm hệ số theo loại dự án:** đồ án môn học thường phải cùng lớp/cùng khoa nên nhân 1.5; dự án cá nhân và hackathon làm từ xa được nên nhân 0.5. Nghĩa là cùng trường quan trọng với đồ án, gần như không quan trọng với dự án cá nhân.

### 4.3. T — Trùng chủ đề quan tâm (trọng số 15)

```
tagsUser = tag của các dự án người dùng từng tham gia (có trọng số theo độ mới)
         ∪ tag người dùng tự khai trong hồ sơ

T = |tagsProject ∩ tagsUser| / |tagsProject|
```

Tag từ dự án gần đây tính nặng hơn tag từ dự án 2 năm trước (hệ số giảm dần theo thời gian), vì mối quan tâm thay đổi.

### 4.4. R — Uy tín (trọng số 20)

```
rating      = điểm đánh giá trung bình, chuẩn hoá về 0–1
response    = tỉ lệ phản hồi yêu cầu/tin nhắn
completion  = số dự án hoàn thành / số dự án từng tham gia

R = 0.5·rating + 0.3·response + 0.2·completion
```

**Xử lý người mới (cold start):** người chưa có dự án nào thì `rating` và `completion` không có dữ liệu. Thay vì cho 0 (sẽ khiến người mới vĩnh viễn không được gợi ý — vòng luẩn quẩn), dùng **trung bình toàn hệ thống** làm giá trị khởi điểm, rồi dịch dần về điểm thật khi có dữ liệu:

```
R_final = (n·R_thật + k·R_trungbình) / (n + k)
    n = số dự án đã hoàn thành
    k = 3   // sau 3 dự án thì điểm thật chiếm đa số
```

Đây là điểm mấu chốt để nền tảng mới không bị "giàu càng giàu": vài người có đánh giá tốt chiếm hết gợi ý, người mới không bao giờ được ai ngó tới.

### 4.5. G — Mối liên kết chung (trọng số 10)

Đúng phần "mối liên kết chung" bạn nói — tận dụng mạng quan hệ sẵn có:

```
+1.0  đã từng làm chung dự án với một thành viên hiện tại và đánh giá nhau ≥ 4 sao
+0.6  có người quen chung (cùng từng làm với một người thứ ba)
+0.4  từng trả lời câu hỏi trong dự án này hoặc dự án của cùng chủ dự án
+0.3  cùng CLB / cùng tham gia một hackathon trước đó
 0.0  không có liên kết nào
```

Lấy giá trị cao nhất, không cộng dồn. Người từng hợp tác tốt với thành viên trong nhóm là tín hiệu mạnh nhất — mạnh hơn cả kỹ năng khớp, vì hợp tính nhau khó tìm hơn học thêm kỹ năng.

### 4.6. Điểm phạt

Trừ thẳng vào điểm tổng:

```
−100  người dùng availability = CLOSED hoặc matchOptIn = false   → loại hẳn
−100  đã là thành viên dự án này
−100  đã có JoinRequest đang PENDING với dự án này                → tránh trùng luồng
−40   availability = BUSY
−30   đã từ chối gợi ý cho chính dự án này trước đó
−20   chủ dự án đã từ chối người này trước đó
−15   người dùng đang tham gia ≥ 3 dự án chưa xong
−15   deadline dự án trùng với deadline dự án khác người dùng đang làm
```

### 4.7. Ngưỡng và giới hạn

- Chỉ tạo gợi ý khi `score ≥ 55` — thà ít mà đúng còn hơn nhiều mà nhảm, vì gợi ý sai vài lần là người dùng tắt tính năng luôn.
- Mỗi người tối đa **5 gợi ý đang mở** cùng lúc; mỗi dự án tối đa **3 gợi ý cho mỗi vị trí trống**.
- Một cặp (người, vị trí) chỉ gợi ý lại sau 30 ngày nếu đã từ chối.
- Gợi ý hết hạn sau **7 ngày** không ai phản hồi.

---

## 5. Khi nào chạy tính toán

Không tính theo thời gian thực (tốn tài nguyên, mà dữ liệu đầu vào cũng không đổi liên tục):

| Thời điểm | Việc làm |
|---|---|
| Dự án mới đăng / thêm vị trí mới | Tìm người khớp cho các vị trí trống |
| Người dùng cập nhật kỹ năng hoặc đổi sang `LOOKING` | Tìm dự án khớp cho người đó |
| Hằng đêm | Quét lại toàn bộ, huỷ gợi ý hết hạn, đánh dấu `STALE` cho vị trí đã đủ người |
| Dự án hoàn thành | Cập nhật lại uy tín và tag quan tâm của các thành viên |

Chạy bằng job nền trong hàng đợi (BullMQ + Redis như đã chốt trong kiến trúc), không chặn request của người dùng.

---

## 6. Chống lạm dụng

- **Giới hạn số lần đồng ý:** một người bấm đồng ý quá nhiều gợi ý rồi bỏ nhóm giữa chừng sẽ bị giảm `completion` → điểm uy tín tụt → ít được gợi ý hơn. Cơ chế tự điều chỉnh, không cần phạt tay.
- **Minh bạch lý do:** luôn hiện vì sao được gợi ý. Không cho người dùng tự chỉnh điểm của mình, nhưng cho họ thấy cách tính để không cảm thấy bị hệ thống xếp đặt mờ ám.
- **Quyền tắt:** `matchOptIn = false` là tắt hoàn toàn, không bao giờ xuất hiện trong gợi ý của ai.

---

## 7. Chưa làm ở v1

- Chế độ hàng chờ thời gian thực ("Tìm trận" rồi đợi ghép) — đợi đủ đông người dùng.
- Ghép cả nhóm với nhau (nhóm thiếu 2 người ghép với cặp 2 người đã quen nhau).
- Học từ hành vi: điều chỉnh trọng số theo tỉ lệ đồng ý thực tế của từng người dùng.
