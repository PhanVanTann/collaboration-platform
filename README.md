# Bảng Ghép Đội

Nền tảng kết nối người cùng làm dự án — đăng dự án cần người, duyệt bảng nhiệm vụ để xin tham gia, hoặc để hệ thống tự ghép đội dựa trên kỹ năng và mối liên kết chung.

> **Trạng thái:** khung dự án đã dựng xong, đang hiện thực các module nghiệp vụ.

## Nền tảng này giải quyết gì

Sinh viên thường xuyên cần tìm người cùng làm đồ án, dự án cá nhân, hackathon — nhưng việc này đang diễn ra rời rạc trong nhóm chat lớp và hội nhóm mạng xã hội. Ba vấn đề lặp lại:

- Bài đăng tìm người trôi nhanh, người có kỹ năng phù hợp không nhìn thấy
- Nhận người lạ vào nhóm là đánh cược — không biết họ có bỏ giữa chừng không
- Làm xong thì mọi thứ tan rã, lần sau tìm người lại bắt đầu từ đầu

Nền tảng mở cho mọi người, không chỉ sinh viên — không có bước xác minh "bạn có phải sinh viên không". Trường và ngành là thông tin tuỳ chọn, chỉ dùng để lọc và gợi ý.

## Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [Đặc tả yêu cầu phần mềm](docs/specification.md) | Phạm vi, đối tượng, yêu cầu chức năng và phi chức năng, luồng nghiệp vụ, quy tắc, kiến trúc, API |
| [Đặc tả cơ sở dữ liệu](docs/database-schema.md) | 23 bảng, từng trường và ràng buộc, kèm lý do thiết kế |
| [Sơ đồ quan hệ dữ liệu](docs/database-erd.md) | ERD dạng Mermaid, GitHub tự render thành hình |
| [Bộ sơ đồ hệ thống](docs/diagrams/) | 30 sơ đồ chia theo loại: use case, tuần tự, luồng dữ liệu, trạng thái, hoạt động, kiến trúc, lớp, hành trình |
| [Thuật toán ghép đội](docs/matchmaking.md) | Công thức tính điểm khớp, xử lý người mới, chống lạm dụng |
| [Bản mẫu giao diện](docs/mockups/) | 18 trang HTML tĩnh + quy ước thiết kế dùng chung |

## Bản mẫu giao diện

18 file HTML trong [`docs/mockups/`](docs/mockups/), mỗi file tự chứa đầy đủ (CSS và JS viết thẳng trong file, không phụ thuộc thư viện ngoài). Tải về mở bằng trình duyệt là xem được, không cần cài gì.

Luồng chính nối các trang:

```
auth → home → quest-board → project-detail → apply
                                                ↓ (chủ dự án duyệt)
                                          join-requests
                                                ↓
                              workspace ←→ inbox
                                                ↓ (dự án hoàn thành)
                                             review → profile
```

Luồng ghép đội tự động chạy song song: `match` ──(cả hai đồng ý)──> `workspace`

Xem [`docs/mockups/README.md`](docs/mockups/README.md) để biết trang nào làm gì và bộ quy ước thiết kế.

## Tính năng chính

- **Bảng nhiệm vụ mở** — ai cũng duyệt và xin tham gia được, không cần quen biết trước
- **Ghép đội tự động** — hệ thống tính điểm khớp theo kỹ năng, trường ngành, chủ đề, uy tín và mối liên kết chung; **chỉ khi cả hai phía cùng đồng ý mới thành nhóm**
- **Hỏi đáp công khai** dưới mỗi dự án — bất kỳ ai cũng trả lời được, không chỉ thành viên
- **Workspace tối thiểu** — mỗi dự án có trang thành viên và phòng chat riêng
- **Đánh giá hai chiều** sau hợp tác — hai bên chỉ thấy đánh giá của nhau sau khi cùng gửi, tránh đọc trước rồi trả đũa

## Công nghệ dự kiến

Nginx · Next.js · NestJS · PostgreSQL + Prisma · Redis (Socket.IO + BullMQ) · Docker Compose

**Quy mô triển khai:** khởi đầu trên **một máy chủ duy nhất** (6 container, khoảng 2 nhân CPU và 4 GB RAM là đủ cho ~1.000 người dùng). Thiết kế tuân thủ sáu nguyên tắc để sau này nhân bản lên nhiều máy mà không phải viết lại — xem [lộ trình mở rộng bốn chặng](docs/diagrams/07-architecture.md#73-lộ-trình-mở-rộng-quy-mô).

Kiến trúc một khối mã chia module rõ ràng, thiết kế để tách thành dịch vụ riêng khi cần — chi tiết ở [mục 7 của đặc tả](docs/specification.md#7-kiến-trúc-hệ-thống).

## Chạy thử

Cần sẵn **Node 22+** và **Docker**.

```bash
# 1. Tạo file cấu hình từ mẫu rồi điền giá trị thật
cp .env.example .env

# Sinh khoá JWT — bắt buộc, ứng dụng sẽ không khởi động nếu khoá quá ngắn
openssl rand -base64 48   # dán vào JWT_SECRET
openssl rand -base64 48   # dán vào JWT_REFRESH_SECRET

# 2. Cài dependency cho cả monorepo
npm install

# 3. Bật PostgreSQL và Redis
npm run infra:up

# 4. Tạo 23 bảng và nạp danh mục ban đầu
npm run db:migrate
npm run db:seed

# 5. Chạy API và giao diện
npm run dev:api    # http://localhost:4000/api/v1/health
npm run dev:web    # http://localhost:3000
```

Chạy toàn bộ bằng Docker (có cả Nginx):

```bash
npm run docker:up      # mở http://localhost
npm run docker:logs
npm run docker:down
```

> Khi chạy `npm run dev` ngoài Docker, nhớ đổi trong `.env`:
> `DATABASE_URL` và `REDIS_URL` dùng `localhost` thay vì tên service `postgres`/`redis`.

## Cấu trúc mã nguồn

```
apps/
├── api/                    NestJS — máy chủ API và worker
│   ├── prisma/
│   │   ├── schema.prisma   23 bảng
│   │   └── seed.ts         danh mục ban đầu
│   └── src/
│       ├── config/         kiểm tra biến môi trường lúc khởi động
│       ├── prisma/         kết nối CSDL qua driver adapter
│       ├── redis/          kết nối Redis dùng chung
│       ├── health/         endpoint kiểm tra thật Postgres + Redis
│       ├── main.ts         khởi động API
│       └── worker.ts       ba hàng đợi chạy nền
└── web/                    Next.js — giao diện người dùng
infra/nginx/                reverse proxy, định tuyến và giới hạn tần suất
docker-compose.yml          6 container, chỉ nginx mở cổng ra ngoài
```

## Bước tiếp theo

- [x] Khởi tạo khung Next.js + NestJS + Prisma
- [x] Dựng `schema.prisma` từ đặc tả cơ sở dữ liệu
- [ ] Chạy migration đầu tiên
- [ ] Hiện thực module `auth` và `users`
- [ ] Hiện thực module `projects` và `join-requests`
- [ ] Hiện thực module `matching` theo [thuật toán đã chốt](docs/matchmaking.md)
- [ ] Nối giao diện thật theo bản mẫu
