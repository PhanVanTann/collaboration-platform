# Bản mẫu giao diện (UI mockups)

Các file HTML trong thư mục này là bản mẫu tĩnh, mỗi file tự chứa đầy đủ (CSS và JS viết thẳng trong file, không phụ thuộc thư viện ngoài — chỉ tải font từ Google Fonts). Mở trực tiếp bằng trình duyệt là xem được.

Mục đích: chốt hình ảnh và luồng màn hình trước khi dựng code thật. Dữ liệu hiển thị là dữ liệu mẫu, chưa nối API.

## Danh sách trang

18 trang, phủ hết phạm vi v1 và các tính năng mở rộng đã chốt.

| File | Trang | Nội dung chính |
|---|---|---|
| `auth.html` | Đăng nhập / Đăng ký | Gộp 2 chế độ, chuyển bằng tab; đăng nhập Google + email |
| `home.html` | Trang chủ | Bố cục nhật báo: măng sét, tin nổi bật, lưới tin phụ, băng nhân vật ghép đội |
| `quest-board.html` | Bảng nhiệm vụ | Duyệt và lọc dự án đang tuyển |
| `project-detail.html` | Chi tiết nhiệm vụ | Mô tả, vị trí cần tuyển, hỏi đáp công khai, xin tham gia |
| `apply.html` | Gửi yêu cầu tham gia | Chọn vị trí, viết lời nhắn (tối thiểu 30 ký tự), xem hồ sơ gửi kèm |
| `post-project.html` | Đăng nhiệm vụ | Biểu mẫu 3 bước, thêm/xoá vị trí cần tuyển, xem trước trực tiếp |
| `join-requests.html` | Duyệt yêu cầu | Chủ dự án duyệt/từ chối kèm lý do, có hoàn tác, lọc theo trạng thái |
| `workspace.html` | Phòng tổ đội | Chat nhóm, danh sách thành viên, dropdown tin nhắn trên thanh điều hướng |
| `inbox.html` | Hộp thư | Gộp nhắn riêng và chat nhóm, lọc theo loại hội thoại |
| `people.html` | Tìm đồng đội | Duyệt và lọc thành viên theo kỹ năng, trường, ngành, trạng thái |
| `profile.html` | Phiếu nhân vật | Hồ sơ cá nhân kiểu phiếu RPG: chỉ số, kỹ năng, huy hiệu, đánh giá |
| `review.html` | Đánh giá đồng đội | Chấm sao, chọn điểm nổi bật, viết nhận xét sau khi dự án xong |
| `profile-public.html` | Hồ sơ người khác | Mối liên kết chung, kỹ năng khớp, mời vào dự án |
| `match.html` | Ghép đội tự động | Điểm khớp, lý do ghép, hai bên cùng đồng ý thì vào nhóm ngay |
| `notifications.html` | Thông báo | Gộp theo ngày, tách riêng việc cần xử lý, nút hành động trong dòng |
| `settings.html` | Cài đặt tài khoản | Hồ sơ, kỹ năng, ghép đội, thông báo, bảo mật, vùng nguy hiểm |
| `plans.html` | Gói thành viên | Miễn phí / VIP / CLB-Khoa, bảng so sánh, nguyên tắc minh bạch |

### Luồng chính nối các trang

```
auth → home → quest-board → project-detail → apply
                                                ↓ (chủ dự án duyệt)
                                          join-requests
                                                ↓
                              workspace ←→ inbox (nhắn riêng / chat nhóm)
                                                ↓ (dự án hoàn thành)
                                             review → profile
```

Luồng ghép đội tự động (song song, không thay thế luồng trên):

```
match ──(cả hai đồng ý)──> workspace → review
```

Nhánh phụ: `post-project` (tạo dự án mới), `people` → `profile-public` (tìm người rồi mời vào dự án),
`notifications` (vào thẳng việc cần xử lý), `settings` / `plans` (tài khoản).

Thuật toán tính điểm ghép đội viết riêng ở [`../matchmaking.md`](../matchmaking.md).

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
