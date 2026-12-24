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

### 7.3.0. Hiện tại: đúng một máy chủ

**Toàn bộ hệ thống chạy trên một máy duy nhất.** Sáu container ở sơ đồ 7.2 đều nằm trên cùng một máy, nói chuyện với nhau qua mạng nội bộ của Docker. Không có máy thứ hai nào cả.

| Hạng mục | Giá trị |
|---|---|
| Số máy chủ | **1** |
| Số container | 6 — nginx · web · api · worker · postgres · redis |
| Trong đó `worker` | 1 container phục vụ **3 hàng đợi** tách biệt (xem mục 7.3.1) |
| Cấu hình đủ dùng | 2 nhân CPU · 4 GB RAM · 40 GB SSD |
| Chi phí tham khảo | khoảng 10–20 USD mỗi tháng cho một VPS |
| Phục vụ được | tới khoảng 1.000 người dùng hoạt động |
| Máy chết thì sao | **Mất toàn bộ dịch vụ** — chỉ còn bản sao lưu cơ sở dữ liệu |

**Điểm cần hiểu rõ về số lượng máy ở từng chặng:**

| Chặng | Số máy | Cách tăng năng lực |
|---|---|---|
| **1** — hiện tại | 1 | — |
| **2** — nhân bản ứng dụng | **vẫn 1 máy** (hoặc 2 nếu muốn) | Chạy 3 bản `api` trên cùng một máy to hơn — **tăng theo chiều dọc** trước, rẻ và đơn giản hơn nhiều |
| **3** — tách tầng dữ liệu | 2–4 máy | Postgres tách ra máy riêng, 2 máy Nginx dùng chung IP ảo |
| **4** — tách dịch vụ | 4 máy trở lên | Mỗi dịch vụ nặng một nhóm máy riêng |

> **Đừng nhảy sang nhiều máy quá sớm.** Nâng một máy từ 4 GB lên 16 GB RAM là việc vài phút và không phải đổi gì về kiến trúc. Chuyển sang nhiều máy kéo theo mạng nội bộ, đồng bộ cấu hình, giám sát phân tán — phức tạp hơn hẳn. Chặng 2 (chạy nhiều bản sao ứng dụng trên **một** máy) đã giải quyết được phần lớn vấn đề hiệu năng vì Node.js mặc định chỉ dùng một nhân CPU, chạy 3 bản sao là tận dụng được 3 nhân.

---

### 7.3.1. Worker chạy nền — bao nhiêu và chia hàng đợi thế nào

Chỉ có **một container `worker`** ở chặng 1, nhưng nó phục vụ **ba hàng đợi tách biệt**. Đây là điểm quan trọng: gộp mọi việc vào một hàng đợi sẽ gây **tắc đầu hàng** — một đợt tính điểm ghép đội chạy 3 phút sẽ chặn toàn bộ email xác thực tài khoản xếp sau nó.

| Hàng đợi | Việc gì | Tính chất | Độ song song | Vì sao đặt mức đó |
|---|---|---|---|---|
| `matching` | Tính điểm khớp, tạo gợi ý ghép đội | **Nặng CPU**, chạy theo đợt, chậm | **2** | Bằng số nhân CPU rảnh. Đặt cao hơn chỉ khiến các việc giành CPU của nhau, tổng thời gian không giảm |
| `mail` | Gửi email thông báo, khôi phục mật khẩu | **Chờ mạng**, mỗi việc nhanh nhưng phải đợi máy chủ SMTP trả lời | **20** | Phần lớn thời gian là ngồi chờ phản hồi, không tốn CPU — chạy 20 việc song song vẫn nhẹ |
| `maintenance` | Dọn thông báo quá 30 ngày, huỷ gợi ý hết hạn, tính lại uy tín | Chạy theo lịch, thường là ban đêm | **1** | Không ai chờ kết quả, chạy tuần tự cho đơn giản và dễ lần lỗi |

```mermaid
flowchart LR
    API["api<br/>đẩy việc vào hàng đợi"]
    CRON["Lịch chạy đêm"]

    subgraph RD["Redis — ba hàng đợi tách biệt"]
        direction TB
        Q1[("matching")]
        Q2[("mail")]
        Q3[("maintenance")]
    end

    subgraph W["Container worker"]
        direction TB
        P1["Bộ xử lý matching<br/>song song 2"]
        P2["Bộ xử lý mail<br/>song song 20"]
        P3["Bộ xử lý maintenance<br/>song song 1"]
    end

    PG[("postgres")]
    SMTP["Dịch vụ email"]

    API --> Q1
    API --> Q2
    CRON --> Q3
    Q1 --> P1
    Q2 --> P2
    Q3 --> P3
    P1 --> PG
    P2 --> SMTP
    P3 --> PG
```

**Vì sao một container mà vẫn tách được ba hàng đợi:** BullMQ cho phép một tiến trình đăng ký nhiều `Worker`, mỗi cái gắn một hàng đợi và một mức song song riêng. Không cần ba container ở quy mô nhỏ.

#### Khi nào cần thêm worker

| Dấu hiệu | Việc cần làm |
|---|---|
| Hàng đợi `mail` tồn đọng, người dùng than không nhận được email xác thực | Tăng độ song song của `mail` lên 50 — rẻ nhất, chỉ đổi một con số |
| Hàng đợi `matching` tồn đọng, gợi ý ghép đội tới chậm quá nửa ngày | Tăng độ song song `matching` lên bằng số nhân CPU, hoặc giãn lịch quét đêm |
| Tăng độ song song rồi mà CPU máy đã chạm trần | Thêm container `worker` thứ hai — BullMQ tự chia việc, **không sợ hai worker làm trùng một việc** |
| Tính điểm ghép đội chiếm hết CPU, ảnh hưởng tới `api` | Tách `matching` ra container riêng, giới hạn CPU cho nó bằng `cpus` của Docker |

```yaml
# docker-compose.yml — chặng 2: tách matching ra để nó không giành CPU với api
services:
  worker-mail:
    command: node dist/worker.js --queues=mail,maintenance
    deploy:
      replicas: 1

  worker-matching:
    command: node dist/worker.js --queues=matching
    deploy:
      replicas: 1
      resources:
        limits:
          cpus: '1.5'        # chặn không cho nó ăn hết CPU của api
```

> **An toàn khi chạy nhiều worker:** BullMQ dùng khoá nguyên tử trong Redis, mỗi việc chỉ được đúng một worker nhận. Thêm bao nhiêu worker cũng không sợ gửi email hai lần hay tạo gợi ý trùng — điều kiện là **mọi worker phải trỏ vào cùng một Redis**.

**Số worker theo từng chặng:**

| Chặng | Container worker | Cách chia |
|---|---|---|
| **1** | 1 | Một container phục vụ cả ba hàng đợi |
| **2** | 1–2 | Tách `matching` ra riêng khi nó giành CPU với `api` |
| **3** | 2–3 | `matching` nhân bản theo nhu cầu, `mail` thường chỉ cần một |
| **4** | Theo dịch vụ | `matching` trở thành dịch vụ riêng với nhóm worker của nó |

---

### 7.3.2. Vì sao thiết kế sẵn cho nhiều máy ngay từ khi chỉ có một

Hệ thống khởi đầu trên **một máy chủ** nhưng được thiết kế để tăng quy mô theo từng chặng mà **không phải viết lại**. Phần này nêu rõ chỗ nào đã sẵn sàng, chỗ nào sẽ chặn, và dấu hiệu nào cho biết đã tới lúc nâng cấp.

### 7.3.3. Nguyên tắc nền — không có nguyên tắc này thì mọi chặng sau đều bế tắc

| Nguyên tắc | Vì sao bắt buộc | Trạng thái trong thiết kế |
|---|---|---|
| **Máy chủ không giữ trạng thái** | Mỗi yêu cầu phải xử lý được ở bất kỳ bản sao nào. Nếu lưu phiên hay biến tạm trong bộ nhớ tiến trình thì không thể thêm bản sao thứ hai | ✅ Phiên lưu ở Redis, không ở bộ nhớ |
| **Không ghi tệp xuống ổ đĩa cục bộ** | Ảnh đại diện lưu trên đĩa máy A thì máy B không đọc được | ✅ Dùng S3-compatible ngay từ đầu |
| **WebSocket dùng Redis adapter** | Người gửi ở tiến trình 1, người nhận ở tiến trình 2 — không có Redis làm cầu thì tin nhắn không tới | ✅ Đã chọn Socket.IO + Redis Pub/Sub |
| **Việc nặng đẩy vào hàng đợi** | Tính điểm ghép đội và gửi email không được chặn yêu cầu HTTP | ✅ BullMQ worker tách riêng |
| **Module không truy vấn thẳng bảng của nhau** | Muốn tách module thành dịch vụ riêng thì ranh giới dữ liệu phải rõ từ trước | ✅ Chỉ gọi qua tầng dịch vụ |
| **Mọi truy vấn danh sách đều phân trang** | Một truy vấn trả 50.000 bản ghi sẽ giết máy chủ dù có bao nhiêu bản sao | ✅ NFR-PERF-04 |

> Năm nguyên tắc đầu nếu bỏ sót ngay từ đầu thì sau này phải sửa lại gần như toàn bộ tầng ứng dụng. Đây là lý do chúng được chốt ở giai đoạn thiết kế chứ không để "tính sau".

### 7.3.4. Bốn chặng mở rộng

```mermaid
flowchart LR
    S1["<b>Chặng 1</b> — 1 máy<br/>Một máy chủ, 6 container<br/>tới ~1.000 người dùng"]
    S2["<b>Chặng 2</b> — vẫn 1 máy<br/>Nhân bản ứng dụng<br/>tới ~10.000"]
    S3["<b>Chặng 3</b> — 2 tới 4 máy<br/>Tách tầng dữ liệu<br/>tới ~100.000"]
    S4["<b>Chặng 4</b> — từ 4 máy<br/>Tách dịch vụ<br/>trên 100.000"]

    S1 -->|"API chạm 70% CPU<br/>liên tục"| S2
    S2 -->|"Postgres thành<br/>nút thắt"| S3
    S3 -->|"Một module<br/>lấn át tài nguyên"| S4
```

#### Chặng 1 — Một máy chủ (hiện tại)

Mọi container chạy chung một máy qua Docker Compose. Đủ cho giai đoạn đầu và cả khi đã có vài nghìn người dùng.

**Dấu hiệu cần chuyển chặng:** CPU container `api` trên 70% kéo dài, hoặc thời gian phản hồi trung bình vượt 2 giây (NFR-PERF-01).

#### Chặng 2 — Nhân bản tầng ứng dụng (vẫn trên một máy)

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

Chỉ cần thêm bản sao vào khối `upstream` của Nginx — **không đổi một dòng mã ứng dụng** nhờ các nguyên tắc ở mục 7.3.3.

**Vẫn chạy trên một máy chủ**, chỉ là máy to hơn (vd 4 nhân CPU, 8–16 GB RAM). Lý do: Node.js mặc định chỉ dùng **một nhân CPU** cho mỗi tiến trình, nên máy 4 nhân mà chạy một bản `api` thì phí 3 nhân. Chạy 3 bản sao là tận dụng hết. Đây là cách tăng năng lực rẻ nhất và không đụng gì tới kiến trúc.

| Việc cần làm | Ghi chú |
|---|---|
| Thêm `api` và `worker` vào `upstream` | Nginx tự chia tải vòng tròn |
| Bật Redis adapter cho Socket.IO | Để tin nhắn đi xuyên các bản sao |
| Thêm `PgBouncer` trước Postgres | Mỗi bản sao mở sẵn một pool kết nối; 3 bản sao × 20 kết nối đã chạm trần mặc định 100 của Postgres |
| Theo dõi số kết nối WebSocket mỗi bản sao | Kết nối WebSocket giữ lâu nên phân bố dễ lệch |

**Lưu ý về sticky session:** nếu dùng Redis adapter thì **không cần** cấu hình sticky. Nhưng nếu để Socket.IO rơi về chế độ long-polling (trình duyệt cũ, proxy chặn WebSocket) thì các yêu cầu polling của cùng một phiên phải về đúng một bản sao — lúc đó mới cần `ip_hash` trong Nginx.

#### Chặng 3 — Tách và tăng cường tầng dữ liệu (bắt đầu cần nhiều máy)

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

### 7.3.5. Những gì cần đo trước khi quyết định nâng cấp

Không nâng cấp theo cảm tính. Bốn nhóm chỉ số cần theo dõi từ ngày đầu:

| Nhóm | Chỉ số | Ngưỡng cần hành động |
|---|---|---|
| Ứng dụng | CPU và bộ nhớ từng container | CPU > 70% kéo dài 15 phút |
| Ứng dụng | Thời gian phản hồi phân vị 95 | > 2 giây (NFR-PERF-01) |
| Cơ sở dữ liệu | Số truy vấn chậm, số kết nối đang mở | Kết nối > 80% giới hạn pool |
| Thời gian thực | Số kết nối WebSocket đồng thời | > 5.000 mỗi bản sao |
| Hàng đợi `mail` | Độ dài hàng đợi, thời gian chờ việc | Việc chờ > 2 phút (người dùng đang đợi email) |
| Hàng đợi `matching` | Độ dài hàng đợi, thời gian chạy mỗi đợt | Việc chờ > 6 giờ (không ai chờ gấp) |

### 7.3.6. Bảng tổng kết — đã sẵn sàng và còn thiếu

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

---

## 7.4. Cân bằng tải và tính sẵn sàng cao

### 7.4.1. Ai đang làm cân bằng tải

**Nginx vừa là reverse proxy vừa là bộ cân bằng tải** — từ chặng 2 trở đi, khối `upstream` có nhiều bản sao thì Nginx tự chia lưu lượng. Không cần thêm thành phần nào khác ở quy mô này.

```nginx
upstream api_app {
    least_conn;                                   # xem giải thích ở 7.4.2
    server api_1:4000 max_fails=3 fail_timeout=30s;
    server api_2:4000 max_fails=3 fail_timeout=30s;
    server api_3:4000 max_fails=3 fail_timeout=30s;
    keepalive 32;                                 # tái dùng kết nối, giảm bắt tay TCP
}
```

### 7.4.2. Chọn thuật toán chia tải — WebSocket đổi cách tính

| Thuật toán | Cách hoạt động | Hợp với |
|---|---|---|
| `round_robin` (mặc định) | Lần lượt từng bản sao | REST API — mỗi yêu cầu ngắn, xong là đóng |
| `least_conn` | Ưu tiên bản sao đang **ít kết nối đang mở** nhất | **WebSocket** — kết nối sống lâu |
| `ip_hash` | Cùng IP luôn về cùng bản sao | Chỉ khi cần sticky session |

> **Vì sao chọn `least_conn` cho hệ thống này:** round-robin đếm *số yêu cầu* đã chia, không đếm *số kết nối còn sống*. Với WebSocket giữ hàng giờ, sau một đợt khởi động lại bản sao, round-robin vẫn chia đều yêu cầu mới trong khi một bản sao có thể đang ôm 4.000 kết nối cũ còn bản sao vừa khởi động lại trống trơn. `least_conn` nhìn đúng vào số kết nối đang mở nên phân bố cân hơn.

**Khi nào cần `ip_hash`:** chỉ khi Socket.IO rơi về chế độ long-polling (trình duyệt cũ hoặc proxy công ty chặn WebSocket). Lúc đó các yêu cầu polling của cùng một phiên phải về đúng một bản sao. Nếu dùng Redis adapter và WebSocket chạy bình thường thì **không cần sticky**, mà sticky còn làm phân bố tải lệch đi.

### 7.4.3. Kiểm tra sức khoẻ — hạn chế của Nginx bản miễn phí

Đây là chỗ dễ hiểu nhầm:

| Loại kiểm tra | Nginx bản mã nguồn mở | Ghi chú |
|---|---|---|
| **Thụ động** (passive) | ✅ Có sẵn | Chỉ phát hiện lỗi **sau khi** đã có yêu cầu thật thất bại. `max_fails=3` nghĩa là 3 người dùng phải gặp lỗi trước khi Nginx loại bản sao đó ra |
| **Chủ động** (active) | ❌ Không có | Chỉ có ở Nginx Plus (trả phí). Đây là loại tự gọi `/health` định kỳ để biết bản sao chết **trước khi** người dùng chạm vào |

**Ba cách xử lý, chọn theo giai đoạn:**

1. **Chấp nhận kiểm tra thụ động** (chặng 2) — đặt `max_fails=2 fail_timeout=10s` để loại nhanh. Vài người dùng gặp lỗi khi một bản sao chết, nhưng với quy mô này là chấp nhận được.
2. **Dùng `healthcheck` của Docker Compose** — container không khoẻ thì Docker tự khởi động lại, Nginx không cần biết. Rẻ và hiệu quả cho một máy chủ.
3. **Chuyển sang HAProxy** (chặng 3 trở đi) — kiểm tra chủ động có sẵn trong bản miễn phí, cộng thêm trang thống kê trực quan.

```yaml
# docker-compose.yml — cách 2, đơn giản nhất
services:
  api:
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:4000/api/v1/health"]
      interval: 15s
      timeout: 3s
      retries: 3
      start_period: 40s
    deploy:
      replicas: 3
      restart_policy:
        condition: on-failure
```

Nghĩa là cần thêm **endpoint `/api/v1/health`** ở NestJS — trả về trạng thái kết nối Postgres và Redis, không chỉ trả `200 OK` suông. Một bản sao mất kết nối cơ sở dữ liệu vẫn trả `200` ở tầng HTTP nhưng thực chất đã hỏng.

### 7.4.4. Vấn đề điểm chết đơn lẻ

Ở thiết kế hiện tại, **Nginx chết là cả hệ thống chết** — dù có 3 bản sao `api` khoẻ mạnh phía sau. Tương tự với Postgres và Redis: mỗi thứ chỉ có một bản.

```mermaid
flowchart TB
    U["Người dùng"]

    subgraph SPOF["Điểm chết đơn lẻ — chặng 1 và 2"]
        N1["Nginx<br/>chỉ 1 bản"]
        P1[("Postgres<br/>chỉ 1 bản")]
        R1[("Redis<br/>chỉ 1 bản")]
    end

    subgraph OK["Đã dư thừa"]
        A1["api #1"]
        A2["api #2"]
        A3["api #3"]
    end

    U --> N1
    N1 --> A1
    N1 --> A2
    N1 --> A3
    A1 --> P1
    A1 --> R1
```

**Mức độ nghiêm trọng khác nhau, nên cách xử lý cũng khác:**

| Thành phần | Hỏng thì sao | Khắc phục khi nào |
|---|---|---|
| **Nginx** | Mất toàn bộ dịch vụ | Chặng 3 — dựng 2 bản + IP ảo |
| **Postgres** | Mất toàn bộ dịch vụ **và có nguy cơ mất dữ liệu** | Ưu tiên cao nhất — sao lưu hằng ngày từ chặng 1, thêm bản sao chờ ở chặng 3 |
| **Redis** | Mất phiên đăng nhập (người dùng phải đăng nhập lại) và chat thời gian thực; dữ liệu chính vẫn an toàn | Chặng 3 — Redis Sentinel |
| **Worker** | Thông báo và gợi ý ghép đội chậm, nhưng việc vẫn nằm trong hàng đợi, không mất | Thấp — chạy 2 bản là đủ |

> **Thứ tự ưu tiên đúng:** sao lưu Postgres quan trọng hơn mọi thứ khác. Nginx chết thì khởi động lại trong vài phút là xong; Postgres mất dữ liệu mà không có bản sao lưu thì **không có cách nào cứu**.

### 7.4.5. Dựng Nginx dư thừa (chặng 3)

```mermaid
flowchart TB
    U["Người dùng"]
    DNS["DNS<br/>trỏ về IP ảo"]
    VIP(["IP ảo — keepalived"])

    N1["Nginx #1<br/>MASTER"]
    N2["Nginx #2<br/>BACKUP"]

    A1["api #1"]
    A2["api #2"]
    A3["api #3"]

    U --> DNS
    DNS --> VIP
    VIP -->|đang giữ IP| N1
    VIP -.->|tiếp quản khi #1 chết| N2

    N1 --> A1
    N1 --> A2
    N1 --> A3
    N2 -.-> A1
    N2 -.-> A2
    N2 -.-> A3
```

**Cách hoạt động:** `keepalived` cho hai máy Nginx cùng chia sẻ một **IP ảo** (VIP). Bình thường máy MASTER giữ IP và nhận toàn bộ lưu lượng; nếu nó chết, máy BACKUP tự tiếp quản IP trong vài giây. DNS luôn trỏ về IP ảo nên không cần đổi bản ghi DNS — đây là điểm mấu chốt, vì DNS có cache nên đổi bản ghi mất hàng chục phút mới lan hết.

**Nếu chuyển lên nhà cung cấp đám mây** thì không cần tự dựng: dùng thẳng load balancer của họ (AWS ALB, Google Cloud LB, DigitalOcean LB). Họ lo dư thừa, kiểm tra sức khoẻ chủ động và chứng chỉ TLS — Nginx lúc đó lùi về làm việc nội bộ hoặc bỏ hẳn.

### 7.4.6. Tóm tắt theo chặng

| Chặng | Cân bằng tải | Kiểm tra sức khoẻ | Dư thừa |
|---|---|---|---|
| **1** — một máy | Không cần | `healthcheck` của Docker | Chỉ sao lưu Postgres |
| **2** — nhiều bản ứng dụng | Nginx + `least_conn` | Thụ động (`max_fails`) + Docker healthcheck | Tầng ứng dụng đã dư thừa |
| **3** — tách dữ liệu | Nginx hoặc HAProxy | Chủ động qua HAProxy | 2 Nginx + VIP · Postgres có bản sao chờ · Redis Sentinel |
| **4** — nhiều dịch vụ | Load balancer của nhà cung cấp hoặc Ingress của Kubernetes | Nhà cung cấp lo | Toàn bộ các tầng |

**Việc cần làm ngay ở chặng 1** dù chưa có bộ cân bằng tải nào: viết endpoint `/api/v1/health` kiểm tra thật (Postgres + Redis) và bật `healthcheck` trong Docker Compose. Hai thứ này rẻ, làm một lần, và là điều kiện cần cho mọi chặng sau.
