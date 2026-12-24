# 3. Sơ đồ tuần tự (sequence)

## 3.1. Xin tham gia và được duyệt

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

## 3.2. Ghép đội tự động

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

## 3.3. Nhắn tin thời gian thực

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

## 3.4. Đánh giá hai chiều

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
