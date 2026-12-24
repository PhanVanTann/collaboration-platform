# 7. Sơ đồ kiến trúc và triển khai

## 6.1. Phân lớp và module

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

## 6.2. Triển khai

```mermaid
flowchart TB
    subgraph Internet
        User["Người dùng"]
    end

    subgraph Edge["Lớp biên"]
        CDN["CDN / Reverse proxy<br/>HTTPS, chống DDoS"]
    end

    subgraph Host["Máy chủ — Docker Compose"]
        direction TB
        C1["Container: web<br/>Next.js"]
        C2["Container: api<br/>NestJS"]
        C3["Container: worker<br/>BullMQ"]
        C4["Container: postgres"]
        C5["Container: redis"]
    end

    subgraph Cloud["Dịch vụ đám mây"]
        R2["Cloudflare R2<br/>ảnh đại diện, tệp"]
        SMTP["Dịch vụ gửi email"]
    end

    Backup[("Sao lưu hằng ngày")]

    User --> CDN
    CDN --> C1
    CDN --> C2
    C1 --> C2
    C2 --> C4
    C2 --> C5
    C3 --> C4
    C3 --> C5
    C5 -.->|hàng đợi| C3
    C2 --> R2
    C3 --> SMTP
    C4 -.-> Backup
```

---
