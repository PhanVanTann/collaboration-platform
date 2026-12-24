# Bộ sơ đồ hệ thống

30 sơ đồ chia theo loại, mỗi file một loại cho dễ đọc và dễ in. Tất cả viết bằng Mermaid — GitHub, GitLab và VS Code (có tiện ích Mermaid) đều tự render thành hình.

## Danh sách

| File | Sơ đồ | Trả lời câu hỏi |
|---|---|---|
| [01-use-case.md](./01-use-case.md) | 2 | Ai làm được gì — sơ đồ tổng quan in vừa một trang ngang, phân cấp tác nhân, bảng danh mục 46 use case |
| [02-use-case-detail.md](./02-use-case-detail.md) | 6 | Use case nào gọi use case nào (include/extend), kèm đặc tả chi tiết 3 use case trọng tâm |
| [03-sequence.md](./03-sequence.md) | 4 | Các thành phần trao đổi với nhau theo thứ tự nào |
| [04-data-flow.md](./04-data-flow.md) | 2 | Dữ liệu đi từ đâu tới đâu, lưu ở kho nào |
| [05-state.md](./05-state.md) | 4 | Một bản ghi đi qua những trạng thái nào |
| [06-activity.md](./06-activity.md) | 2 | Quy trình nghiệp vụ rẽ nhánh ra sao |
| [07-architecture.md](./07-architecture.md) | 8 | Hệ thống gồm những khối nào, chạy ở đâu, **mở rộng quy mô theo lộ trình nào, cân bằng tải và dư thừa ra sao** |
| [08-class.md](./08-class.md) | 1 | Các thực thể chính, thuộc tính và quan hệ |
| [09-user-journey.md](./09-user-journey.md) | 1 | Người dùng trải qua cảm xúc gì ở mỗi bước |

Sơ đồ quan hệ dữ liệu chi tiết (ERD) nằm riêng ở [`../database-erd.md`](../database-erd.md).

## Nên đọc theo thứ tự nào

**Nếu cần nắm nhanh hệ thống làm gì:**
[01 Use case tổng quan](./01-use-case.md) → [09 Hành trình người dùng](./09-user-journey.md)

**Nếu chuẩn bị viết code:**
[07 Kiến trúc](./07-architecture.md) → [08 Lớp](./08-class.md) → [05 Trạng thái](./05-state.md) → [03 Tuần tự](./03-sequence.md)

**Nếu lo chuyện mở rộng quy mô:**
[mục 7.3 Lộ trình mở rộng](./07-architecture.md#73-lộ-trình-mở-rộng-quy-mô) → [mục 7.4 Cân bằng tải và sẵn sàng cao](./07-architecture.md#74-cân-bằng-tải-và-tính-sẵn-sàng-cao) — bốn chặng kèm dấu hiệu chuyển chặng, thuật toán chia tải, xử lý điểm chết đơn lẻ

**Nếu cần hiểu một nghiệp vụ cụ thể:**
[02 Use case chi tiết](./02-use-case-detail.md) → [06 Hoạt động](./06-activity.md) → [03 Tuần tự](./03-sequence.md)

**Nếu in vào báo cáo:**
Sơ đồ ở mục 1.1 của file 01 được gom lại còn 18 use case để vừa một trang khổ ngang. Các sơ đồ khác đều dưới 15 node nên in khổ dọc vẫn đọc được.

## Quy ước ký hiệu

### Sơ đồ use case

| Ký hiệu | Nghĩa |
|---|---|
| Hình bo tròn dài `( )` ngoài khung | Tác nhân (actor) |
| Hình bo tròn `( )` trong khung | Use case |
| Đường nối không mũi tên `———` | Tác nhân thực hiện use case (association, không có chiều) |
| Mũi tên đậm `══>` kèm "kế thừa" | Tổng quát hoá tác nhân — con làm được mọi việc của cha |
| Mũi tên đứt `-. include .->` | Use case gốc **luôn** gọi use case con |
| Mũi tên đứt `-. extend .->` | Use case mở rộng, chỉ chạy trong điều kiện nhất định |

### Sơ đồ luồng dữ liệu

| Ký hiệu | Nghĩa |
|---|---|
| Hình chữ nhật | Tác nhân ngoài hệ thống |
| Hình tròn / bo tròn | Tiến trình xử lý |
| Hình trụ | Kho dữ liệu |
| Mũi tên | Hướng dữ liệu di chuyển, nhãn ghi dữ liệu gì |

### Sơ đồ trạng thái

| Ký hiệu | Nghĩa |
|---|---|
| `[*] -->` | Trạng thái khởi đầu |
| `--> [*]` | Trạng thái kết thúc |
| Nhãn trên mũi tên | Sự kiện làm đổi trạng thái |
| Khung `note` | Hành động phát sinh khi vào trạng thái đó |

## Tài liệu liên quan

| Tài liệu | Nội dung |
|---|---|
| [Đặc tả yêu cầu phần mềm](../specification.md) | Phạm vi, yêu cầu chức năng, quy tắc nghiệp vụ, kiến trúc |
| [Đặc tả cơ sở dữ liệu](../database-schema.md) | 23 bảng, từng trường và ràng buộc |
| [Sơ đồ quan hệ dữ liệu](../database-erd.md) | ERD đầy đủ |
| [Thuật toán ghép đội](../matchmaking.md) | Công thức tính điểm khớp |
| [Bản mẫu giao diện](../mockups/) | 18 trang HTML tĩnh |
