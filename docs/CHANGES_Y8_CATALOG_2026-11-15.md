# Mở rộng danh mục chơi Y8 — 15/11/2026

Danh mục ba game trước đây được mở rộng thành 12 game có mã nhúng publisher chính thức. Người chơi có thể tìm theo tên, kết hợp thể loại và HTML5/WebGL, xóa bộ lọc và mở game trực tiếp từ bộ sưu tập trên trang chủ. Giữ giao diện đen/trắng, nội dung vi/en và nút Chơi trước khi kết nối game.

- Tách query/filter URL vào `y8-catalog`, có kiểm thử kết hợp bộ lọc, tham số lặp/sai và nội dung vi/en cho mọi game. SSR cùng document navigation giữ CSP đúng theo trang game.
- Thêm `y8-collection` cho storefront; mỗi trang chi tiết giới hạn bốn gợi ý rồi liên kết toàn bộ danh mục.
- Importer giữ allowlist cố định, kiểm nguồn/thumbnail/kích thước, giới hạn phản hồi và ghi atomically; không tải bản build hoặc crawler runtime.
- Sửa hướng dẫn sau chơi thực tế: Neon Jump cần bàn phím; Word Connect nhóm bốn từ cùng chủ đề. Ưu tiên tải ảnh hàng đầu để tránh cảnh báo LCP trên catalog.
- Không thay backend, API, DB, migration hoặc sandbox. Giữ nguyên các bản nháp Turnstile/password không thuộc task.

Kiểm chứng: thao tác gameplay của cả 9 game mới; desktop và mobile emulation; tìm kiếm/kết hợp bộ lọc/rỗng; Play/Stop/focus/fullscreen; bộ sưu tập trang chủ. Bản production local vượt 33 kiểm tra HTTP cho 24 route game vi/en và ranh giới CSP. FE 44 tests, lint/typecheck/build/contracts và 2 tests importer đạt. Xem bằng chứng và giới hạn trong [Y8_HTML5_DEMO.md](Y8_HTML5_DEMO.md).

Rollback: revert commit mở rộng danh mục để về ba game ban đầu; không có DB state. Chưa push/deploy; cần smoke lại trên domain đích nếu có yêu cầu phát hành.
