# 7. Sơ đồ kiến trúc và triển khai

## 7.1. Phân lớp và module

```mermaid
flowchart TB
    subgraph Client["Phía người dùng"]
        Web["Trình duyệt<br/>Next.js + TypeScript"]
    end

    subgraph Server["Máy chủ ứng dụng — NestJS"]
        direction TB
        GW["Cổng vào<br/>REST API + WebSocket"]

        subgraph Modules["Các module nghiệp vụ"]
            direction LR
            M1["auth"]
            M2["users"]
            M3["projects"]
            M4["join-requests"]
            M5["matching"]
            M6["messaging"]
            M7["qa"]
            M8["reviews"]
            M9["notifications"]
            M10["billing"]
        end

        Workers["Tiến trình nền<br/>BullMQ worker"]
    end

    subgraph Data["Tầng dữ liệu"]
        PG[("PostgreSQL<br/>dữ liệu chính")]
        RD[("Redis<br/>phiên, pub/sub, hàng đợi")]
        S3[("Lưu trữ tệp<br/>S3-compatible")]
    end

    subgraph Ext["Dịch vụ ngoài"]
        GA["Google OAuth"]
        ML["Dịch vụ email"]
        Pay["Cổng thanh toán"]
    end

    Web -->|HTTPS| GW
    Web <-->|WebSocket| GW
    GW --> Modules

    M1 --> PG
    M2 --> PG
    M3 --> PG
    M4 --> PG
    M5 --> PG
    M6 --> PG
    M7 --> PG
    M8 --> PG
    M9 --> PG
    M10 --> PG

    M6 <-->|pub/sub| RD
    M1 -->|phiên| RD
    Modules -->|đẩy việc| RD
    RD --> Workers
    Workers --> PG

    M2 --> S3
    M1 <--> GA
    Workers --> ML
    M10 <--> Pay
```

**Nguyên tắc giữa các module:** module chỉ gọi nhau qua tầng dịch vụ, **không truy vấn thẳng bảng của module khác**. Nhờ vậy `messaging` (tải thời gian thực cao) và `matching` (tính toán nặng) tách ra chạy riêng được mà không phải viết lại.

## 7.2. Triển khai

```mermaid
flowchart TB
    User["Người dùng<br/>trình duyệt"]
    CDN["CDN<br/>chống DDoS, cache ảnh tĩnh"]

    subgraph Host["Máy chủ — Docker Compose"]
        direction TB

        NGX["Container: nginx<br/>reverse proxy<br/>cổng 80 / 443"]

        subgraph App["Tầng ứng dụng"]
            direction LR
            C1["Container: web<br/>Next.js :3000"]
            C2["Container: api<br/>NestJS :4000"]
            C3["Container: worker<br/>BullMQ"]
        end

        subgraph Data["Tầng dữ liệu"]
            direction LR
            C4["Container: postgres<br/>:5432"]
            C5["Container: redis<br/>:6379"]
        end
    end

    subgraph Cloud["Dịch vụ ngoài"]
        R2["Cloudflare R2<br/>ảnh đại diện, tệp"]
        SMTP["Dịch vụ gửi email"]
        LE["Let's Encrypt<br/>cấp chứng chỉ TLS"]
    end

    Backup[("Sao lưu<br/>hằng ngày")]

    User -->|HTTPS| CDN
    CDN -->|HTTPS| NGX

    NGX -->|"/ → giao diện"| C1
    NGX -->|"/api → REST"| C2
    NGX -->|"/socket.io → WebSocket"| C2

    C1 -->|gọi API phía máy chủ| C2
    C2 --> C4
    C2 --> C5
    C3 --> C4
    C3 --> C5
    C5 -.->|lấy việc từ hàng đợi| C3

    C2 --> R2
    C3 --> SMTP
    NGX <-.->|gia hạn chứng chỉ| LE
    C4 -.-> Backup
```

### Vì sao cần Nginx đứng trước

Không có Nginx thì phải phơi trực tiếp hai cổng ứng dụng (`:3000` cho giao diện, `:4000` cho API) ra Internet, và trình duyệt gọi sang cổng khác sẽ dính CORS. Nginx gom tất cả về **một tên miền, một cổng 443**, rồi định tuyến nội bộ theo đường dẫn.

| Nhiệm vụ | Vì sao để Nginx làm thay vì ứng dụng |
|---|---|
| **Kết thúc TLS** | Chứng chỉ quản lý một chỗ, Next.js và NestJS chỉ cần nói HTTP nội bộ — đơn giản hoá cấu hình và không phải nạp lại ứng dụng khi gia hạn chứng chỉ |
| **Định tuyến theo đường dẫn** | `/` sang giao diện, `/api` sang API, `/socket.io` sang WebSocket — trình duyệt chỉ thấy một tên miền nên **không phát sinh CORS** |
| **Nâng cấp WebSocket** | Cần `proxy_set_header Upgrade` và `Connection` thì kết nối thời gian thực mới đi qua được proxy |
| **Nén Gzip / Brotli** | Nén ở tầng proxy rẻ hơn và áp dụng cho mọi phản hồi, không phải cấu hình riêng từng ứng dụng |
| **Giới hạn tần suất** | Chặn ngay ở biên trước khi chạm tới ứng dụng — đỡ tốn tài nguyên hơn chặn ở tầng NestJS (NFR-SEC-04) |
| **Phục vụ tệp tĩnh** | Ảnh, CSS, JS build sẵn do Nginx trả thẳng, không bắt Node.js xử lý |
| **Cân bằng tải** | Khi cần chạy nhiều bản `api`, chỉ thêm vào khối `upstream`, không đổi gì ở ứng dụng |
| **Chặn cổng nội bộ** | Chỉ Nginx mở ra ngoài; postgres, redis, worker không bao giờ lộ cổng ra Internet |

### Phác thảo cấu hình định tuyến

```nginx
upstream web_app  { server web:3000; }
upstream api_app  { server api:4000; }

server {
    listen 443 ssl http2;
    server_name bangghepdoi.vn;

    ssl_certificate     /etc/letsencrypt/live/bangghepdoi.vn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/bangghepdoi.vn/privkey.pem;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    # giới hạn tần suất cho nhóm endpoint nhạy cảm
    location /api/v1/auth/ {
        limit_req zone=auth_zone burst=5 nodelay;
        proxy_pass http://api_app;
        include    proxy_params;
    }

    # WebSocket cho chat và thông báo thời gian thực
    location /socket.io/ {
        proxy_pass http://api_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade    $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 3600s;      # giữ kết nối lâu, tránh rớt giữa chừng
    }

    location /api/ {
        proxy_pass http://api_app;
        include    proxy_params;
    }

    # mọi thứ còn lại về giao diện
    location / {
        proxy_pass http://web_app;
        include    proxy_params;
    }
}

# chuyển hướng HTTP sang HTTPS
server {
    listen 80;
    server_name bangghepdoi.vn;
    return 301 https://$host$request_uri;
}
```

**Hai chỗ dễ sai khi cấu hình:**

1. **Thiếu `proxy_read_timeout` dài cho `/socket.io/`** — mặc định Nginx ngắt kết nối không có dữ liệu sau 60 giây, khiến chat tự rớt rồi phải kết nối lại liên tục.
2. **Thiếu hai header `Upgrade` và `Connection`** — WebSocket sẽ bị hạ cấp thành HTTP thường và kết nối thất bại, trong khi log không báo lỗi rõ ràng.

---

## 7.3. Lộ trình mở rộng quy mô

Hệ thống khởi đầu trên **một máy chủ** nhưng được thiết kế để tăng quy mô theo từng chặng mà **không phải viết lại**. Phần này nêu rõ chỗ nào đã sẵn sàng, chỗ nào sẽ chặn, và dấu hiệu nào cho biết đã tới lúc nâng cấp.

### 7.3.1. Nguyên tắc nền — không có nguyên tắc này thì mọi chặng sau đều bế tắc

| Nguyên tắc | Vì sao bắt buộc | Trạng thái trong thiết kế |
|---|---|---|
| **Máy chủ không giữ trạng thái** | Mỗi yêu cầu phải xử lý được ở bất kỳ bản sao nào. Nếu lưu phiên hay biến tạm trong bộ nhớ tiến trình thì không thể thêm bản sao thứ hai | ✅ Phiên lưu ở Redis, không ở bộ nhớ |
| **Không ghi tệp xuống ổ đĩa cục bộ** | Ảnh đại diện lưu trên đĩa máy A thì máy B không đọc được | ✅ Dùng S3-compatible ngay từ đầu |
| **WebSocket dùng Redis adapter** | Người gửi ở tiến trình 1, người nhận ở tiến trình 2 — không có Redis làm cầu thì tin nhắn không tới | ✅ Đã chọn Socket.IO + Redis Pub/Sub |
| **Việc nặng đẩy vào hàng đợi** | Tính điểm ghép đội và gửi email không được chặn yêu cầu HTTP | ✅ BullMQ worker tách riêng |
| **Module không truy vấn thẳng bảng của nhau** | Muốn tách module thành dịch vụ riêng thì ranh giới dữ liệu phải rõ từ trước | ✅ Chỉ gọi qua tầng dịch vụ |
| **Mọi truy vấn danh sách đều phân trang** | Một truy vấn trả 50.000 bản ghi sẽ giết máy chủ dù có bao nhiêu bản sao | ✅ NFR-PERF-04 |

> Năm nguyên tắc đầu nếu bỏ sót ngay từ đầu thì sau này phải sửa lại gần như toàn bộ tầng ứng dụng. Đây là lý do chúng được chốt ở giai đoạn thiết kế chứ không để "tính sau".

### 7.3.2. Bốn chặng mở rộng

```mermaid
flowchart LR
    S1["<b>Chặng 1</b><br/>Một máy chủ<br/>— tới ~1.000 người dùng"]
    S2["<b>Chặng 2</b><br/>Nhân bản ứng dụng<br/>— tới ~10.000"]
    S3["<b>Chặng 3</b><br/>Tách tầng dữ liệu<br/>— tới ~100.000"]
    S4["<b>Chặng 4</b><br/>Tách dịch vụ<br/>— trên 100.000"]

    S1 -->|"API chạm 70% CPU<br/>liên tục"| S2
    S2 -->|"Postgres thành<br/>nút thắt"| S3
    S3 -->|"Một module<br/>lấn át tài nguyên"| S4
```

#### Chặng 1 — Một máy chủ (hiện tại)

Mọi container chạy chung một máy qua Docker Compose. Đủ cho giai đoạn đầu và cả khi đã có vài nghìn người dùng.

**Dấu hiệu cần chuyển chặng:** CPU container `api` trên 70% kéo dài, hoặc thời gian phản hồi trung bình vượt 2 giây (NFR-PERF-01).

#### Chặng 2 — Nhân bản tầng ứng dụng

```mermaid
flowchart TB
    U["Người dùng"]
    NGX["Nginx<br/>cân bằng tải"]

    subgraph APP["Tầng ứng dụng — nhân bản tự do"]
        direction LR
        A1["api #1"]
        A2["api #2"]
        A3["api #3"]
        W1["worker #1"]
        W2["worker #2"]
    end

    subgraph DATA["Tầng dữ liệu — vẫn một bản"]
        direction LR
        PG[("postgres")]
        RD[("redis")]
    end

    U --> NGX
    NGX --> A1
    NGX --> A2
    NGX --> A3
    A1 --> PG
    A2 --> PG
    A3 --> PG
    A1 <--> RD
    A2 <--> RD
    A3 <--> RD
    RD -.->|hàng đợi| W1
    RD -.->|hàng đợi| W2
    W1 --> PG
    W2 --> PG
```

Chỉ cần thêm bản sao vào khối `upstream` của Nginx — **không đổi một dòng mã ứng dụng** nhờ các nguyên tắc ở mục 7.3.1.

| Việc cần làm | Ghi chú |
|---|---|
| Thêm `api` và `worker` vào `upstream` | Nginx tự chia tải vòng tròn |
| Bật Redis adapter cho Socket.IO | Để tin nhắn đi xuyên các bản sao |
| Thêm `PgBouncer` trước Postgres | Mỗi bản sao mở sẵn một pool kết nối; 3 bản sao × 20 kết nối đã chạm trần mặc định 100 của Postgres |
| Theo dõi số kết nối WebSocket mỗi bản sao | Kết nối WebSocket giữ lâu nên phân bố dễ lệch |

**Lưu ý về sticky session:** nếu dùng Redis adapter thì **không cần** cấu hình sticky. Nhưng nếu để Socket.IO rơi về chế độ long-polling (trình duyệt cũ, proxy chặn WebSocket) thì các yêu cầu polling của cùng một phiên phải về đúng một bản sao — lúc đó mới cần `ip_hash` trong Nginx.

#### Chặng 3 — Tách và tăng cường tầng dữ liệu

Khi Postgres thành nút thắt, làm theo thứ tự **từ rẻ tới đắt**:

| Thứ tự | Biện pháp | Giải quyết được gì | Chi phí thay đổi mã |
|---|---|---|---|
| 1 | Thêm index đúng chỗ, xem lại truy vấn chậm | Phần lớn vấn đề hiệu năng ở giai đoạn này | Không |
| 2 | Cache kết quả đọc nhiều vào Redis (danh sách dự án, hồ sơ công khai) | Giảm mạnh tải đọc | Thấp — thêm một lớp bọc |
| 3 | Tách Postgres ra máy riêng | Giải phóng CPU cho ứng dụng | Chỉ đổi chuỗi kết nối |
| 4 | Thêm bản sao đọc (read replica) | Truy vấn đọc tách khỏi ghi | Trung bình — phải định tuyến đọc/ghi |
| 5 | Chuyển tìm kiếm sang Meilisearch hoặc Elasticsearch | Khi tìm kiếm toàn văn của Postgres chậm | Trung bình — module `projects` và `users` |
| 6 | Phân mảnh bảng theo thời gian (`Message`, `Notification`) | Hai bảng này tăng nhanh nhất | Cao |

**Vì sao đánh index và cache trước:** đổi hạ tầng tốn tiền và rủi ro, trong khi phần lớn truy vấn chậm ở giai đoạn này đến từ thiếu index hoặc truy vấn N+1. Nhảy thẳng sang read replica khi chưa tối ưu truy vấn là chữa sai bệnh.

**Hai bảng cần theo dõi sát:** `Message` và `Notification` tăng theo cấp số nhân với số người dùng. Thiết kế đã chuẩn bị sẵn — `Notification` tự xoá sau 30 ngày (FR-NOTI-07), còn `Message` có index `(conversationId, createdAt)` để phân mảnh theo thời gian không phải sửa truy vấn.

#### Chặng 4 — Tách thành dịch vụ riêng

Chỉ tách khi **một module cụ thể** lấn át tài nguyên, không tách vì "cho hiện đại". Thứ tự tách theo mức độ đáng tách:

```mermaid
flowchart TB
    NGX["Nginx / API Gateway"]

    subgraph Tach["Tách ra trước"]
        MSG["Dịch vụ messaging<br/>WebSocket, tải thời gian thực cao"]
        MATCH["Dịch vụ matching<br/>tính toán nặng, chạy nền"]
    end

    subgraph Loi["Khối lõi — tách sau cùng"]
        CORE["auth · users · projects<br/>join-requests · qa · reviews"]
    end

    RD[("Redis<br/>pub/sub + hàng đợi")]
    PG[("Postgres")]

    NGX -->|"/socket.io"| MSG
    NGX -->|"/api"| CORE
    MSG <--> RD
    MATCH <--> RD
    CORE <--> RD
    MSG --> PG
    MATCH --> PG
    CORE --> PG
```

| Module | Đáng tách? | Lý do |
|---|---|---|
| `messaging` | **Tách trước nhất** | Giữ hàng nghìn kết nối WebSocket, đặc tính tải khác hẳn REST — nhân bản riêng hiệu quả hơn |
| `matching` | **Tách thứ hai** | Tính toán nặng theo đợt, cần CPU nhiều nhưng không cần phản hồi tức thì; tách ra thì tăng CPU riêng cho nó mà không đụng phần còn lại |
| `notifications` | Có thể | Đã chạy nền sẵn, tách ra khá dễ |
| `auth` · `users` · `projects` · `join-requests` | **Không nên tách** | Phụ thuộc dữ liệu chặt chẽ với nhau; tách ra chỉ đổi lỗi cơ sở dữ liệu thành lỗi mạng |

> **Cảnh báo:** tách dịch vụ sớm là sai lầm phổ biến nhất. Một khối mã chia module rõ ràng chạy trên 3 máy xử lý tốt hơn nhiều so với 8 microservice mà đội ngũ chưa đủ người vận hành. Chỉ tách khi đo được rằng một module thực sự là nút thắt.

### 7.3.3. Những gì cần đo trước khi quyết định nâng cấp

Không nâng cấp theo cảm tính. Bốn nhóm chỉ số cần theo dõi từ ngày đầu:

| Nhóm | Chỉ số | Ngưỡng cần hành động |
|---|---|---|
| Ứng dụng | CPU và bộ nhớ từng container | CPU > 70% kéo dài 15 phút |
| Ứng dụng | Thời gian phản hồi phân vị 95 | > 2 giây (NFR-PERF-01) |
| Cơ sở dữ liệu | Số truy vấn chậm, số kết nối đang mở | Kết nối > 80% giới hạn pool |
| Thời gian thực | Số kết nối WebSocket đồng thời | > 5.000 mỗi bản sao |
| Hàng đợi | Độ dài hàng đợi, thời gian chờ việc | Việc chờ > 5 phút |

### 7.3.4. Bảng tổng kết — đã sẵn sàng và còn thiếu

| Hạng mục | Tình trạng | Ghi chú |
|---|---|---|
| Ứng dụng không giữ trạng thái | ✅ Đã thiết kế | Phiên ở Redis |
| Lưu tệp ngoài máy chủ | ✅ Đã thiết kế | S3-compatible |
| WebSocket nhân bản được | ✅ Đã thiết kế | Redis adapter |
| Việc nặng chạy nền | ✅ Đã thiết kế | BullMQ |
| Ranh giới module rõ ràng | ✅ Đã thiết kế | Không truy vấn chéo bảng |
| Phân trang mọi danh sách | ✅ Đã thiết kế | NFR-PERF-04 |
| Dọn dữ liệu cũ tự động | ✅ Đã thiết kế | Thông báo xoá sau 30 ngày |
| Gộp kết nối (PgBouncer) | ⬜ Chặng 2 | Chỉ cần khi có nhiều bản sao |
| Lớp cache đọc | ⬜ Chặng 3 | Thêm khi tải đọc tăng |
| Tách đọc / ghi | ⬜ Chặng 3 | Cần sửa tầng truy cập dữ liệu |
| Máy chủ tìm kiếm riêng | ⬜ Chặng 3 | Khi tìm kiếm Postgres chậm |
| Giám sát và cảnh báo | ⬜ **Nên làm sớm** | Không đo được thì không biết khi nào cần nâng cấp |

**Việc nên làm sớm nhất, ngay từ chặng 1:** dựng giám sát. Không có số liệu thì mọi quyết định nâng cấp đều là đoán mò, mà đoán sai ở tầng hạ tầng thì vừa tốn tiền vừa không giải quyết được vấn đề thật.
