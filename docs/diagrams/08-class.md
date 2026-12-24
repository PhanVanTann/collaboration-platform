# 8. Sơ đồ lớp (class)

Rút gọn — chỉ các thực thể trung tâm và quan hệ. Danh sách đầy đủ 23 bảng xem [`database-schema.md`](../database-schema.md).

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

**Chú ý hai quan hệ nét đứt ở cuối:** cả `JoinRequest` và `MatchSuggestion` đều dẫn tới việc tạo `ProjectMember`. Đây là hai luồng song song cùng đích — lý do giữ cả hai giải thích ở [mục 9.3 của đặc tả](../specification.md#93-hai-luồng-vào-nhóm-chạy-song-song).

---
