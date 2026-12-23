# Bản mẫu giao diện (UI mockups)

Các file HTML trong thư mục này là bản mẫu tĩnh, mỗi file tự chứa đầy đủ (CSS và JS viết thẳng trong file, không phụ thuộc thư viện ngoài — chỉ tải font từ Google Fonts). Mở trực tiếp bằng trình duyệt là xem được.

Mục đích: chốt hình ảnh và luồng màn hình trước khi dựng code thật. Dữ liệu hiển thị là dữ liệu mẫu, chưa nối API.

## Danh sách trang

| File | Trang | Nội dung chính |
|---|---|---|
| `auth.html` | Đăng nhập / Đăng ký | Gộp 2 chế độ, chuyển bằng tab; đăng nhập Google + email |
| `home.html` | Trang chủ | Bố cục nhật báo: măng sét, tin nổi bật, lưới tin phụ, băng nhân vật ghép đội |
| `quest-board.html` | Bảng nhiệm vụ | Duyệt và lọc dự án đang tuyển |
| `project-detail.html` | Chi tiết nhiệm vụ | Mô tả, vị trí cần tuyển, hỏi đáp công khai, xin tham gia |
| `workspace.html` | Phòng tổ đội | Chat nhóm, danh sách thành viên, thông tin nhóm |
| `inbox.html` | Hộp thư | Gộp nhắn riêng và chat nhóm, lọc theo loại hội thoại |
| `profile.html` | Phiếu nhân vật | Hồ sơ cá nhân kiểu phiếu RPG: chỉ số, kỹ năng, huy hiệu, đánh giá |

## File phụ trợ (không phải trang sản phẩm)

| File | Dùng để |
|---|---|
| `schema-erd.html` | Sơ đồ quan hệ dữ liệu tương tác — rê chuột để xem bảng nào nối với bảng nào |
| `topbar-compare.html` | So sánh 4 phương án thiết kế thanh điều hướng (đã chọn phương án 1: tab băng game) |

## Quy ước thiết kế dùng chung

Mọi trang đều dùng chung một bộ nhận diện, nếu thêm trang mới thì giữ nguyên:

- **Màu:** nền be (`--bg:#F5EDD3`, `--panel:#EDE0BA`), nhấn cam nhạt (`--accent:#E8A764`) chỉ dùng cho nút và trạng thái đang chọn. Chỉ có giao diện sáng, không làm chế độ tối.
- **Chữ:** Rubik Mono One (tiêu đề lớn), Bitter (nội dung), JetBrains Mono (nhãn, số liệu). Chọn 3 font này vì hiển thị đủ dấu tiếng Việt.
- **Khung panel:** class `.bevel` — giả lập khối nổi kiểu giao diện game 16-bit bằng `inset box-shadow` hai tông sáng/tối, không dùng ảnh.
- **Thanh điều hướng:** tab kiểu "băng game cắm vào khe" — tab đang chọn nhô xuống dưới thanh và đổi sang màu nhấn.
- **Hoạ tiết:** nền giấy kẻ ô + chấm điểm nhịp, vân chéo mờ trong panel, viền răng cưa dưới thanh điều hướng, ngoặc góc cam ở các thẻ, vạch nhấn dưới tiêu đề mục.
- **Chuyển động:** mọi hiệu ứng đều đặt trong `@media (prefers-reduced-motion: no-preference)` để tự tắt khi người dùng bật chế độ giảm chuyển động.
- **Nhân vật pixel:** vẽ bằng thẻ `<rect>` trong SVG với `shape-rendering="crispEdges"`, không dùng ảnh sprite.
