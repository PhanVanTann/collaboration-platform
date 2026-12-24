# 5. Sơ đồ trạng thái (state machine)

## 4.1. Vòng đời dự án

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

## 4.2. Yêu cầu tham gia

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

## 4.3. Gợi ý ghép đội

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

## 4.4. Đánh giá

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
