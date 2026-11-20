# GAVIX Launcher 0.8.1 cho nhóm kiểm thử

Bộ cài Windows x64 có tên `GAVIX-Launcher-x64-setup.exe` trong GitHub Releases, tag `launcher-v0.8.1`. Thành viên đăng nhập bằng tài khoản GitHub có quyền đọc repo. Bản thử nội bộ chưa ký Authenticode. Trên website, mở `/vi/offline-games` để tải bộ cài.

Từ source, chạy `git checkout launcher-v0.8.1`, `pnpm install --frozen-lockfile` và `pnpm --filter @gavix/desktop windows` trên Windows theo hướng dẫn trong `apps/desktop/README.md`. Tạo nhánh riêng từ tag này khi phát triển.

- Sửa JSX làm tab Tải xuống lỗi biên dịch. Đã kiểm tra trực tiếp trên bản cài 0.8.1 với 64 game PC, hàng đợi và 72 game Y8. Tìm Turbo Tails và Y8 giữ đúng tab.
- Kiểm tra local đạt 57 test web và 9 test Rust mặc định. Hai test Rust được đánh dấu bỏ qua mặc định.
- CI lấy bộ cài từ GitHub Release và đối chiếu SHA-256 ở `apps/desktop/installer.sha256` trước khi đóng gói web. Smoke test kiểm tra nút tải và đối chiếu lại nội dung trả qua proxy.
- Lần đồng bộ bao gồm các thay đổi desktop, web, API và migration đã tích lũy trên nhánh launcher. Xem cấu hình dịch vụ trong `docs/CD_HOME_SERVER.md`. Các bài kiểm tra CI dùng cơ sở dữ liệu riêng.
