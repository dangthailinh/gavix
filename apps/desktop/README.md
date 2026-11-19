# GAVIX Launcher cho Windows

Bản thử 0.2.0 chạy trên Windows x64 với WebView2. Kho dùng 12 game trong danh mục Y8 đã duyệt của website và Circuit 15, một trò xếp số đi kèm để cài và chơi offline. Khám phá hỗ trợ tìm kiếm, lọc và vi/en. Thư viện liệt kê game Y8 đã lưu trong SQLite và bản Circuit 15 đã cài trên máy. Chọn game Y8, bấm **Lưu vào thư viện** hoặc **Tạo icon Desktop** để lưu. **Bỏ khỏi thư viện** gỡ lối mở Windows do bản này tạo nếu nội dung shortcut còn khớp. Hàng đợi rỗng cho tới khi triển khai đường tải bản phát hành ở mốc B.

## Build

Tại thư mục gốc, cài Node và pnpm theo cấu hình monorepo, Rust stable MSVC, Visual Studio C++ Build Tools, Windows SDK và WebView2. Chạy `pnpm install --frozen-lockfile`, sau đó `pnpm --filter @gavix/desktop windows`. Lệnh này biên dịch frontend tĩnh rồi đóng gói NSIS per-user vào `apps/desktop/src-tauri/target/release/bundle/nsis`. Build thử nội bộ chưa ký Authenticode.

## Chạy thử

Mở **Circuit 15**, chọn **Cài game mẫu** và bật **Tạo icon Desktop**. Sau khi đóng tất cả cửa sổ GAVIX, mở shortcut để chơi. Chạm ô cạnh khoảng trống để trượt. Game tự chứa chỉ dùng loopback. GAVIX đối chiếu SHA-256 từng tài nguyên với bản mẫu biên dịch sẵn. Game Y8 dùng mã nhúng và ảnh từ danh mục nhà phát hành đã có trên website, tải khi người chơi bấm Chơi online.

Mỗi loại player có profile WebView2 riêng. Cửa sổ chính là nơi duy nhất được gọi command cài game và tạo shortcut. Shortcut chứa ID mục thư viện, và được lưu qua Windows Shell Link tại thư mục Desktop thực của người dùng. Đăng nhập, quản lý ZIP từ creator, hàng đợi tải qua CDN và cập nhật tự động thuộc các mốc tiếp theo.
