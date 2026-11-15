# Progression: chỉ theo dõi game web — 15/11/2026

Owner D2, UI D1, contract D1/D2. Chủ dự án đổi phạm vi: tạm bỏ tích hợp game PC; chỉ theo dõi game HTML5 chơi trên GAVIX.

- API chặn progression cho Windows/Linux/macOS, gồm catalog, tạo key, tạo mã, đọc thành tích và ghi sự kiện. Dữ liệu cũ giữ nguyên; tổng XP/giờ chơi, danh sách game/huy hiệu và showcase chỉ tính HTML5 hợp lệ, lọc trước phân trang.
- Game server chỉ gắn sự kiện vào phiên WEB đang có. Không tạo phiên SERVER độc lập; server heartbeat không cộng giờ. Thiếu phiên WEB trả `WEB_PLAY_SESSION_REQUIRED`. Legacy SERVER không ghi tiến độ được nhưng owner vẫn kết thúc phiên/thu hồi key được.
- Giờ chơi và mốc PLAYTIME HTML5 hoạt động qua phiên đăng nhập/heartbeat trên web, không yêu cầu mã kết nối hoặc SDK. Điều kiện GAME_EVENT trong game vẫn cần nguồn xác thực từ game server; không nhận XP hoặc lời tuyên bố thắng từ iframe.
- Trang game PC và Studio PC ẩn phần progression; tải/chơi game PC vẫn như trước. Nội dung vi/en hướng dẫn phạm vi HTML5. SDK/example/HTTP harness và browser QA script cập nhật cho HTML5.
- OpenAPI 0.8.1 và generated types cập nhật; không sửa schema, migration cũ, dependency hoặc toolchain. Không khởi động lại stack/DB local của người dùng.

Kiểm chứng local: backend verify 206/206 pass (Java 21/PostgreSQL 18.6 Testcontainers), gồm 23 progression integration tests và 3 kiểm thử mới cho chặn PC, từ chối standalone clock, bảo toàn dữ liệu/thu hồi. Node 24.18.0: frontend lint/typecheck, Vitest 38/38 và production build pass; SDK 4/4, contract generation/drift check pass. Python QA script syntax hợp lệ. Hash thay đổi riêng `apps/web/next-env.d.ts` được bảo toàn. CI của commit hiện hành được theo dõi trên PR #20.

Browser progression desktop/mobile vẫn chưa chạy: lệnh bật frontend kiểm thử trước đó bị automatic approval review chặn, chưa nhận xác nhận bật tạm môi trường test. Các script QA đã sửa không phải bằng chứng đã chạy. Không tuyên bố merge hoặc deployment.
