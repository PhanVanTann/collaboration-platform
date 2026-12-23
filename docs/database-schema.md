# Đặc tả cơ sở dữ liệu — Nền tảng kết nối dự án

Phạm vi: nền tảng mở (không giới hạn sinh viên) để đăng dự án, tìm người cộng tác, nhắn tin (chat nhóm và nhắn riêng), hỏi-đáp công khai và đánh giá sau hợp tác. 20 bảng, 29 khóa ngoại. Xem sơ đồ trực quan tại artifact "Sơ Đồ Quan Hệ Dữ Liệu".

Quy ước: `uuid` = khóa chính dạng UUID; `?` sau kiểu dữ liệu = cho phép null; `PK` = khóa chính, `FK` = khóa ngoại, `U` = ràng buộc unique.

---

## 1. User

**Mục đích:** Tài khoản người dùng — trung tâm nhận diện danh tính trên toàn hệ thống. Nền tảng mở nên không có field đánh dấu "là sinh viên hay không"; `schoolId`/`majorId` chỉ là thông tin tham khảo tùy chọn.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| email | string | U, not null | Dùng để đăng nhập + liên lạc |
| passwordHash | string? | | Null nếu tài khoản chỉ đăng nhập qua Google |
| googleId | string? | U | Null nếu chưa liên kết Google |
| name | string | | Tên hiển thị |
| avatarUrl | string? | | Ảnh đại diện |
| bio | string? | | Giới thiệu bản thân |
| schoolId | uuid? | FK → School.id | Optional, không bắt buộc, không gate tính năng |
| majorId | uuid? | FK → Major.id | Optional |
| createdAt | datetime | | |
| updatedAt | datetime | | |

**Quan hệ:** 1 User sở hữu nhiều Project, tham gia nhiều ProjectMember, tham gia nhiều Conversation (qua ConversationParticipant), gửi nhiều JoinRequest/Message/ProjectQuestion/ProjectAnswer, viết/nhận nhiều Review, có nhiều Skill (qua UserSkill) và nhiều Role (qua UserRole).

---

## 2. School

**Mục đích:** Danh mục chuẩn hoá tên trường học, tách ra để tránh một trường bị gõ nhiều biến thể khác nhau (vd "ĐH Bách Khoa" vs "Bach Khoa University") — đảm bảo lọc/thống kê chính xác khi scale.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| name | string | U | Tên trường |

**Quan hệ:** 1 School có nhiều User.

---

## 3. Major

**Mục đích:** Danh mục chuẩn hoá tên ngành học, cùng lý do với School.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| name | string | U | Tên ngành |

**Quan hệ:** 1 Major có nhiều User.

---

## 4. Skill

**Mục đích:** Danh mục kỹ năng chuẩn hoá (vd "React", "Figma", "Python") để người dùng gắn vào profile và để dự án lọc đúng người theo kỹ năng.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| name | string | U | Tên kỹ năng |

**Quan hệ:** N-N với User qua bảng trung gian UserSkill.

---

## 5. UserSkill

**Mục đích:** Bảng trung gian hiện thực hoá quan hệ N-N giữa User và Skill — một user có nhiều kỹ năng, một kỹ năng thuộc về nhiều user.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| userId | uuid | PK, FK → User.id | |
| skillId | uuid | PK, FK → Skill.id | |

**Khoá chính:** composite (userId, skillId).

---

## 6. Role

**Mục đích:** Vai trò/gói cấp hệ thống (free, vip, admin...) — tách thành entity riêng (không hard-code enum) để sau này thêm gói trả phí mới (vd VIP) chỉ cần insert dữ liệu, không cần sửa code/migrate. **Không nhầm với ProjectRole** (vị trí cần tuyển trong 1 dự án cụ thể).

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| name | string | U | vd "free", "vip", "admin" |
| description | string? | | Mô tả quyền lợi/quyền hạn |
| createdAt | datetime | | |

**Quan hệ:** N-N với User qua bảng trung gian UserRole.

---

## 7. UserRole

**Mục đích:** Gán Role cho User, hỗ trợ một user có nhiều role cùng lúc (vd vừa "member" vừa "vip") và hỗ trợ role có thời hạn — quan trọng cho mô hình subscription (VIP hết hạn tự rớt về free).

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| userId | uuid | FK → User.id | |
| roleId | uuid | FK → Role.id | |
| assignedAt | datetime | | Lúc gán role |
| expiresAt | datetime? | | Null = vĩnh viễn (free/admin); có giá trị = role dạng subscription (vip) |

**Ràng buộc:** unique(userId, roleId) — một user không gán trùng 1 role nhiều lần.

---

## 8. Project

**Mục đích:** Bảng trung tâm của toàn hệ thống — đại diện cho **một dự án được đăng lên để tìm người cộng tác**. Về UI, mỗi Project là một "post" hiển thị trên trang browse/feed. Mọi bảng khác (role cần tuyển, join request, thành viên, phòng chat, review, hỏi-đáp) đều bám theo Project.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| ownerId | uuid | FK → User.id | Người tạo/đứng đầu dự án |
| title | string | | |
| description | text | | |
| typeId | uuid | FK → ProjectType.id | Loại dự án |
| status | enum | RECRUITING / FULL / COMPLETED / ARCHIVED | Trạng thái vòng đời — giữ enum vì mỗi trạng thái gắn với logic xử lý trong code, không phải danh mục mở |
| deadline | datetime? | | Quan trọng với đồ án môn học/hackathon |
| createdAt | datetime | | |
| updatedAt | datetime | | |

**Quan hệ:** thuộc về 1 User (owner); có nhiều ProjectTag, ProjectRole, JoinRequest, ProjectMember, Review, ProjectQuestion; và 1 Conversation loại PROJECT (phòng chat nhóm).

---

## 9. ProjectType

**Mục đích:** Danh mục loại dự án (đồ án môn học, dự án cá nhân, hackathon, CLB/nghiên cứu...), tách khỏi enum cứng để thêm loại mới không cần migrate.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| name | string | U | Slug nội bộ, vd "hackathon" |
| label | string | | Tên hiển thị, vd "Cuộc thi/Hackathon" |
| createdAt | datetime | | |

**Quan hệ:** 1 ProjectType có nhiều Project.

---

## 10. Tag

**Mục đích:** Danh mục chủ đề/công nghệ chuẩn hoá (vd "AI", "Mobile", "Design") — tách khỏi free-text để tránh trùng ý khác chữ, hỗ trợ autocomplete và thống kê. Cùng mô hình với Skill.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| name | string | U | |

**Quan hệ:** N-N với Project qua bảng trung gian ProjectTag.

---

## 11. ProjectTag

**Mục đích:** Bảng trung gian N-N giữa Project và Tag.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| projectId | uuid | PK, FK → Project.id | |
| tagId | uuid | PK, FK → Tag.id | |

**Khoá chính:** composite (projectId, tagId).

---

## 12. ProjectRole

**Mục đích:** Liệt kê các vị trí mà một Project đang cần tuyển (vd "Backend Developer", cần 2 người). Khác với bảng `Role` (vai trò hệ thống) — đây là vị trí trong phạm vi 1 dự án cụ thể.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| projectId | uuid | FK → Project.id | |
| title | string | | vd "Backend Developer" |
| description | string? | | |
| slotsNeeded | int | | Số lượng cần |
| slotsFilled | int | | Số lượng đã có |
| createdAt | datetime | | |

**Quan hệ:** thuộc về 1 Project; được JoinRequest và ProjectMember tham chiếu optional.

---

## 13. JoinRequest

**Mục đích:** Yêu cầu xin tham gia một Project (mô hình cộng đồng mở: ai cũng chủ động xin tham gia, chủ dự án duyệt/từ chối).

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| projectId | uuid | FK → Project.id | |
| roleId | uuid? | FK → ProjectRole.id | Optional — có thể xin tham gia không chọn vị trí cụ thể |
| userId | uuid | FK → User.id | Người xin tham gia |
| message | string? | | Lời nhắn kèm theo |
| status | enum | PENDING / APPROVED / REJECTED / CANCELLED | Workflow state, giữ enum |
| createdAt | datetime | | |
| updatedAt | datetime | | |

**Ràng buộc:** unique(projectId, userId, roleId) — chặn gửi request trùng khi đang pending.

---

## 14. ProjectMember

**Mục đích:** Thành viên chính thức của một Project sau khi JoinRequest được duyệt. Là nguồn dữ liệu cho "trang nhóm + danh sách thành viên" trong workspace tối thiểu.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| projectId | uuid | FK → Project.id | |
| userId | uuid | FK → User.id | |
| roleId | uuid? | FK → ProjectRole.id | Optional |
| roleTitleSnapshot | string? | | Lưu lại tên vai trò tại thời điểm join, phòng khi ProjectRole bị xoá |
| joinedAt | datetime | | |
| leftAt | datetime? | | Null nếu vẫn còn trong nhóm — giữ lại record để Review vẫn hoạt động được sau khi rời nhóm |

**Ràng buộc:** unique(projectId, userId).

---

## 15. Conversation

**Mục đích:** Một cuộc hội thoại — gom cả chat nhóm theo dự án lẫn nhắn riêng 1-1 vào chung một mô hình, để chỉ cần một hệ thống tin nhắn (một hộp thư, một cách đếm tin chưa đọc, một giao diện).

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| type | enum | DIRECT / PROJECT | DIRECT = nhắn riêng; PROJECT = chat nhóm của dự án |
| projectId | uuid? | FK → Project.id | Chỉ có giá trị khi `type = PROJECT`; null với nhắn riêng |
| createdAt | datetime | | |

**Quan hệ:** có nhiều ConversationParticipant và nhiều Message; thuộc về tối đa 1 Project.

**Lưu ý ở tầng service:**
- Mỗi Project chỉ nên có đúng 1 Conversation loại PROJECT — tạo tự động khi dự án được tạo.
- Với DIRECT giữa 2 người, trước khi tạo mới phải tìm xem đã tồn tại hội thoại nào có đúng 2 người đó chưa, tránh sinh trùng.
- Thành viên của chat nhóm phải khớp với `ProjectMember` đang hoạt động (`leftAt IS NULL`).

---

## 16. ConversationParticipant

**Mục đích:** Ai đang ở trong một hội thoại, và họ đã đọc đến đâu. `lastReadAt` là nguồn dữ liệu để tính số tin chưa đọc hiển thị trên biểu tượng chat.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| conversationId | uuid | PK, FK → Conversation.id | |
| userId | uuid | PK, FK → User.id | |
| joinedAt | datetime | | |
| lastReadAt | datetime? | | Null = chưa đọc tin nào. Số tin chưa đọc = đếm Message có `createdAt > lastReadAt` |

**Khoá chính:** composite (conversationId, userId).

---

## 17. Message

**Mục đích:** Một tin nhắn trong hội thoại — dùng chung cho cả chat nhóm dự án và nhắn riêng, phân biệt qua `Conversation.type`. Khác hẳn ProjectQuestion/ProjectAnswer: tin nhắn là riêng tư giữa những người trong hội thoại, còn hỏi đáp là công khai cho mọi người.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| conversationId | uuid | FK → Conversation.id | Thay cho `projectId` ở bản thiết kế trước |
| senderId | uuid | FK → User.id | |
| content | text | | |
| createdAt | datetime | | Đánh index cùng `conversationId` để tải lịch sử chat nhanh |

---

## 18. Review

**Mục đích:** Đánh giá qua lại giữa các thành viên sau khi hợp tác trong một Project — tăng uy tín, giảm tài khoản ảo/spam.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| projectId | uuid | FK → Project.id | Review phải gắn với 1 dự án cụ thể, chứng minh có hợp tác thật |
| reviewerId | uuid | FK → User.id | Người đánh giá |
| revieweeId | uuid | FK → User.id | Người được đánh giá |
| rating | int | 1–5 | |
| comment | string? | | |
| createdAt | datetime | | |

**Ràng buộc:** unique(projectId, reviewerId, revieweeId) — mỗi người chỉ review 1 lần cho 1 người trong 1 dự án. `reviewerId != revieweeId` kiểm tra ở tầng service (Postgres không hỗ trợ trực tiếp qua Prisma).

---

## 19. ProjectQuestion

**Mục đích:** Câu hỏi công khai gắn với một Project — ai cũng xem/hỏi được (không chỉ thành viên), hiển thị ngay dưới mô tả dự án. Mục tiêu: người đang gặp vấn đề hỏi ở đây, cộng đồng rộng hơn vào trả lời, giúp tích luỹ kinh nghiệm — khác hẳn Message (chat riêng tư nội bộ).

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| projectId | uuid | FK → Project.id | |
| authorId | uuid | FK → User.id | Người hỏi |
| title | string | | |
| content | text | | |
| createdAt | datetime | | |
| updatedAt | datetime | | |

**Quan hệ:** có nhiều ProjectAnswer.

---

## 20. ProjectAnswer

**Mục đích:** Câu trả lời cho một ProjectQuestion. Tách riêng khỏi Question (không gộp chung 1 bảng tự tham chiếu) để mô hình rõ ràng kiểu Stack Overflow: 1 câu hỏi — nhiều câu trả lời phẳng, không lồng nhiều cấp.

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| id | uuid | PK | |
| questionId | uuid | FK → ProjectQuestion.id | |
| authorId | uuid | FK → User.id | Người trả lời — bất kỳ ai, không giới hạn thành viên dự án |
| content | text | | |
| createdAt | datetime | | |
| updatedAt | datetime | | |

**Lưu ý v1:** chưa có cơ chế "accepted answer" hay upvote — để giai đoạn sau.

---

## Tổng kết danh mục mở vs trạng thái quy trình

Nguyên tắc đã áp dụng xuyên suốt schema:

- **Danh mục mở** (ai đó có thể thêm giá trị mới mà không cần sửa code) → tách thành entity riêng: `School`, `Major`, `Skill`, `Tag`, `ProjectType`, `Role`.
- **Trạng thái quy trình** (mỗi trạng thái gắn với hành vi code cụ thể, cần validation khi chuyển trạng thái) → giữ nguyên enum: `Project.status`, `JoinRequest.status`.
