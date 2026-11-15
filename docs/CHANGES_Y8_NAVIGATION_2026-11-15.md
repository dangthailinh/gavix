# Sửa đường dẫn demo còn mở FreeToGame — 15/11/2026

## Vấn đề và thay đổi

Bản thêm Y8 trước đó để nguyên trang `/demo` và đích tìm kiếm của toolbar. Người dùng vào bằng liên kết cũ tiếp tục thấy Palia, PUBG, Genshin và Flyff. Bản này chuyển trang demo và bookmark chi tiết FreeToGame sang catalog Y8 cho cả vi/en; toolbar tìm kiếm/thể loại trong khu Y8 và lối vào demo trang chủ dùng đúng catalog mới.

Giữ query tìm tên, category/technology hợp lệ; chỉ chuyển thể loại puzzle cũ khi có cùng nghĩa. Không ánh xạ game cũ sang một game Y8 không liên quan. ID không có dạng `freetogame-<số>` vẫn 404. Danh mục cộng đồng và backend không đổi. Snapshot/component FreeToGame cũ chưa bị xóa khỏi source; các route demo không render chúng nữa.

## Kiểm chứng

- Regression HTTP: 3 tests đạt trên dev 3000 và production local 3100; trước sửa 7 subtest thất bại do route/toolbar/lối vào cũ.
- 44 tests Vitest / 14 files; lint, typecheck, build, contracts:check và git diff --check đạt.
- 33 HTTP checks đạt: 24 trang game vi/en, bộ lọc, trang chủ, 404, CSP theo từng game và không tải iframe trước click.
- Edge thật: desktop 1440×1000 mở catalog từ trang chủ; tìm WORD ra Word Connect; menu Thể thao ra Ping Pong 3d. Mobile emulation 390×844: bookmark cũ chuyển đúng Y8, tìm NEON ra Neon Jump, chiều rộng nội dung bằng viewport.
- Ảnh: `.local/y8/navigation-desktop.png`, `.local/y8/navigation-mobile.png`. Không chạy lại gameplay toàn bộ game; xem nghiệm thu trong `Y8_HTML5_DEMO.md`.

## Phạm vi vận hành

Đã rebuild và khởi động lại preview local 3100. Không push/publish/deploy. Không thêm dependency, contract, migration hay thay đổi API. Backend local chưa chạy nên auth session/catalog cộng đồng vẫn báo lỗi kết nối thật. Rollback bằng revert commit sửa điều hướng và rebuild frontend; không có migration dữ liệu.
