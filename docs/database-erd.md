# Sơ đồ quan hệ dữ liệu (ERD)

Sơ đồ Mermaid dưới đây phản ánh đúng 23 bảng / 37 khóa ngoại đã chốt trong [`database-schema.md`](./database-schema.md) — xem file đó để đọc mô tả chi tiết từng trường. GitHub/GitLab tự render được khối ```mermaid``` này thành hình khi xem file trên web.

Ký hiệu cardinality (crow's foot, chuẩn ERD):
- `||` một và chỉ một (bắt buộc)
- `|o` không hoặc một (optional — FK có thể null)
- `o{` không hoặc nhiều

```mermaid
erDiagram
    User ||--o{ Project : owns
    School |o--o{ User : ""
    Major |o--o{ User : ""

    User ||--o{ UserSkill : ""
    Skill ||--o{ UserSkill : ""

    User ||--o{ UserRole : ""
    Role ||--o{ UserRole : ""

    Project ||--o{ ProjectTag : ""
    Tag ||--o{ ProjectTag : ""

    ProjectType ||--o{ Project : ""

    Project ||--o{ ProjectRole : ""
    Project ||--o{ JoinRequest : ""
    ProjectRole |o--o{ JoinRequest : ""
    User ||--o{ JoinRequest : applies

    Project ||--o{ ProjectMember : ""
    User ||--o{ ProjectMember : ""
    ProjectRole |o--o{ ProjectMember : ""

    Project |o--o| Conversation : "phòng chat nhóm"
    Conversation ||--o{ ConversationParticipant : ""
    User ||--o{ ConversationParticipant : ""
    Conversation ||--o{ Message : ""
    User ||--o{ Message : sends

    ProjectRole ||--o{ RoleSkill : ""
    Skill ||--o{ RoleSkill : ""

    Project ||--o{ MatchSuggestion : ""
    ProjectRole ||--o{ MatchSuggestion : ""
    User ||--o{ MatchSuggestion : "được gợi ý"

    User ||--o{ Notification : nhận
    User |o--o{ Notification : "gây ra (actor)"
    Project |o--o{ Notification : ""

    Project ||--o{ Review : ""
    User ||--o{ Review : reviews
    User ||--o{ Review : "is reviewed"

    Project ||--o{ ProjectQuestion : ""
    User ||--o{ ProjectQuestion : asks
    ProjectQuestion ||--o{ ProjectAnswer : ""
    User ||--o{ ProjectAnswer : answers

    User {
        uuid id PK
        string email UK
        string passwordHash
        string googleId UK
        string name
        string avatarUrl
        string bio
        uuid schoolId FK
        uuid majorId FK
        string availability "LOOKING | BUSY | CLOSED"
        int weeklyHours
        boolean matchOptIn
        datetime createdAt
        datetime updatedAt
    }

    School {
        uuid id PK
        string name UK
    }

    Major {
        uuid id PK
        string name UK
    }

    Skill {
        uuid id PK
        string name UK
    }

    UserSkill {
        uuid userId PK, FK
        uuid skillId PK, FK
        int level "1-5 mức thành thạo"
    }

    Role {
        uuid id PK
        string name UK
        string description
        datetime createdAt
    }

    UserRole {
        uuid id PK
        uuid userId FK
        uuid roleId FK
        datetime assignedAt
        datetime expiresAt "null = vĩnh viễn"
    }

    Project {
        uuid id PK
        uuid ownerId FK
        string title
        string description
        uuid typeId FK
        string status
        datetime deadline
        datetime createdAt
        datetime updatedAt
    }

    ProjectType {
        uuid id PK
        string name UK
        string label
        datetime createdAt
    }

    Tag {
        uuid id PK
        string name UK
    }

    ProjectTag {
        uuid projectId PK, FK
        uuid tagId PK, FK
    }

    ProjectRole {
        uuid id PK
        uuid projectId FK
        string title
        string description
        int slotsNeeded
        int slotsFilled
        datetime createdAt
    }

    JoinRequest {
        uuid id PK
        uuid projectId FK
        uuid roleId FK
        uuid userId FK
        string message
        string status
        datetime createdAt
        datetime updatedAt
    }

    ProjectMember {
        uuid id PK
        uuid projectId FK
        uuid userId FK
        uuid roleId FK
        string roleTitleSnapshot
        datetime joinedAt
        datetime leftAt
    }

    Conversation {
        uuid id PK
        string type "DIRECT | PROJECT"
        uuid projectId FK "null nếu nhắn riêng"
        datetime createdAt
    }

    ConversationParticipant {
        uuid conversationId PK, FK
        uuid userId PK, FK
        datetime joinedAt
        datetime lastReadAt "null = chưa đọc"
    }

    Message {
        uuid id PK
        uuid conversationId FK
        uuid senderId FK
        string content
        datetime createdAt
    }

    RoleSkill {
        uuid roleId PK, FK
        uuid skillId PK, FK
        int minLevel
        boolean required "false = biết thì tốt"
    }

    MatchSuggestion {
        uuid id PK
        uuid projectId FK
        uuid roleId FK
        uuid userId FK
        float score "0-100"
        json reasons "lý do hiển thị"
        json breakdown "điểm từng thành phần"
        string userState "PENDING | ACCEPTED | DECLINED"
        string ownerState "PENDING | ACCEPTED | DECLINED"
        string status "OPEN | MATCHED | DECLINED | EXPIRED | STALE"
        datetime expiresAt
        datetime createdAt
        datetime updatedAt
    }

    Notification {
        uuid id PK
        uuid userId FK "người nhận"
        string type "JOIN_REQUEST_* | MATCH_* | MESSAGE_* ..."
        uuid actorId FK "null nếu hệ thống sinh"
        uuid projectId FK
        json payload "dữ liệu dựng câu + link"
        string groupKey "gộp nhiều sự kiện cùng loại"
        datetime readAt "null = chưa đọc"
        datetime createdAt
    }

    Review {
        uuid id PK
        uuid projectId FK
        uuid reviewerId FK
        uuid revieweeId FK
        int rating
        string comment
        datetime createdAt
    }

    ProjectQuestion {
        uuid id PK
        uuid projectId FK
        uuid authorId FK
        string title
        string content
        datetime createdAt
        datetime updatedAt
    }

    ProjectAnswer {
        uuid id PK
        uuid questionId FK
        uuid authorId FK
        string content
        datetime createdAt
        datetime updatedAt
    }
```
