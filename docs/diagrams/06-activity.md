# 6. Sơ đồ hoạt động (activity)

## 5.1. Từ tìm dự án tới vào nhóm

```mermaid
flowchart TD
    Start([Bắt đầu]) --> DangNhap{Đã đăng nhập?}
    DangNhap -->|Chưa| Login[Đăng nhập hoặc đăng ký]
    Login --> HoSo{Hồ sơ đã có kỹ năng?}
    DangNhap -->|Rồi| HoSo

    HoSo -->|Chưa| KhaiKyNang[Khai báo kỹ năng và mức độ]
    KhaiKyNang --> Duyet
    HoSo -->|Rồi| Duyet[Duyệt bảng nhiệm vụ]

    Duyet --> Loc[Lọc theo kỹ năng, loại dự án]
    Loc --> ChonDA{Thấy dự án<br/>phù hợp?}

    ChonDA -->|Không| ChoGoiY[Chờ gợi ý ghép đội tự động]
    ChoGoiY --> NhanGoiY[Nhận thông báo có gợi ý]
    NhanGoiY --> XemDiem[Xem điểm khớp và lý do]
    XemDiem --> DongY{Đồng ý?}
    DongY -->|Không| Duyet
    DongY -->|Có| ChoBenKia{Chủ dự án<br/>đã đồng ý?}
    ChoBenKia -->|Chưa| Cho[Chờ phía kia xác nhận]
    Cho --> ChoBenKia
    ChoBenKia -->|Rồi| VaoNhom

    ChonDA -->|Có| XemChiTiet[Mở chi tiết dự án]
    XemChiTiet --> CoThacMac{Còn thắc mắc?}
    CoThacMac -->|Có| Hoi[Đặt câu hỏi công khai<br/>hoặc nhắn riêng chủ dự án]
    Hoi --> XemChiTiet
    CoThacMac -->|Không| ChonViTri[Chọn vị trí muốn nhận]

    ChonViTri --> VietLoiNhan[Viết lời nhắn]
    VietLoiNhan --> KiemTra{Đủ 30 ký tự?}
    KiemTra -->|Chưa| VietLoiNhan
    KiemTra -->|Rồi| Gui[Gửi yêu cầu]

    Gui --> ChoDuyet[Chờ chủ dự án xử lý]
    ChoDuyet --> KetQua{Kết quả}
    KetQua -->|Từ chối| DocLyDo[Đọc lý do từ chối]
    DocLyDo --> Duyet
    KetQua -->|Duyệt| VaoNhom[Vào phòng tổ đội]

    VaoNhom --> LamViec[Trao đổi và làm dự án]
    LamViec --> Xong{Dự án<br/>hoàn thành?}
    Xong -->|Chưa| LamViec
    Xong -->|Rồi| DanhGia[Đánh giá đồng đội]
    DanhGia --> End([Kết thúc])
```

## 5.2. Chủ dự án xử lý yêu cầu

```mermaid
flowchart TD
    Start([Nhận thông báo<br/>có yêu cầu mới]) --> Mo[Mở trang duyệt yêu cầu]
    Mo --> XemChoTrong[Xem tình trạng chỗ trống<br/>từng vị trí]
    XemChoTrong --> XemHoSo[Xem hồ sơ người gửi:<br/>kỹ năng, uy tín, tỉ lệ phản hồi]
    XemHoSo --> DocLoiNhan[Đọc lời nhắn]

    DocLoiNhan --> KhopKhong{Kỹ năng và<br/>thời gian rảnh<br/>có hợp?}

    KhopKhong -->|Không rõ| NhanTin[Nhắn riêng hỏi thêm]
    NhanTin --> DocLoiNhan

    KhopKhong -->|Không hợp| TuChoi[Bấm Từ chối]
    TuChoi --> NeuLyDo[Nhập lý do bắt buộc]
    NeuLyDo --> GuiTuChoi[Gửi — người kia đọc được lý do]
    GuiTuChoi --> ConNua{Còn yêu cầu<br/>khác?}

    KhopKhong -->|Hợp| ConCho{Vị trí<br/>còn chỗ?}
    ConCho -->|Hết chỗ| ThongBaoHet[Từ chối kèm lý do<br/>vị trí đã đủ]
    ThongBaoHet --> ConNua
    ConCho -->|Còn| Duyet[Bấm Duyệt]

    Duyet --> TaoTV[Hệ thống tạo thành viên,<br/>thêm vào phòng chat,<br/>huỷ gợi ý treo]
    TaoTV --> ChaoNhom[Chào thành viên mới<br/>trong chat nhóm]
    ChaoNhom --> ConNua

    ConNua -->|Còn| XemHoSo
    ConNua -->|Hết| DuNguoi{Mọi vị trí<br/>đã đủ?}
    DuNguoi -->|Chưa| End([Tiếp tục tuyển])
    DuNguoi -->|Rồi| DoiTrangThai[Dự án chuyển sang ĐỦ NGƯỜI]
    DoiTrangThai --> End
```

---
