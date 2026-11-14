# Thêm demo chơi game Y8 trong GAVIX

Trước đây catalog FreeToGame chỉ hiển thị metadata và mở trang nguồn. Slice này bổ sung mục demo HTML5 riêng với ba game nhúng chính thức từ publisher Y8; người dùng chủ động bấm Chơi rồi có thể Dừng hoặc dùng Toàn màn hình.

- D1: `apps/web/src/app/[locale]/demo/html5`, `y8-player`, snapshot, i18n và CSS riêng; giữ cấu trúc storefront hiện tại.
- D3 review: CSP chỉ mở đúng URL game ở route tương ứng; không wildcard. Liên kết vào player dùng document navigation để tránh CSP cũ của SPA. Thumbnail dùng CDN/path allowlist và bản ảnh 760w để không vỡ hình ở card.
- D2: không đổi backend, OpenAPI, database hoặc migration; giữ nguyên scan/moderation/origin của game upload.
- `scripts/import-y8-demo.py`: import thủ công ba mục được chọn từ một trang publisher; giới hạn response, xác thực nguồn và fail closed, ghi snapshot atomically. Có test metadata thiếu/duplicate và URL nguồn/thumbnail sai.

Review đã sửa các điểm: CSP khi chuyển route bằng SPA; focus sau Stop; chiều cao game dọc; ảnh nhỏ bị mờ; lời trạng thái không coi iframe load là gameplay; mô tả Puppy Match theo gameplay quan sát được.

Test thật: Puppy Match tăng 0/3 → 1/3; Animal Jigsaw kéo được mảnh và chạm chọn level trên mobile; Block Sort hoàn thành Level 1. FE 32 tests, lint/typecheck/build/contracts/audit đạt; Python 11 pass, 6 integration tests DB skipped. Nguồn, hướng dẫn và bằng chứng/giới hạn đầy đủ ở [Y8_HTML5_DEMO.md](Y8_HTML5_DEMO.md).

Rollback: revert slice FE/script/docs này; không có DB state cần rollback. Chưa push/deploy; cần smoke lại provider trên domain đích khi được yêu cầu phát hành. Không gộp hai bản nháp Turnstile/password đang có trong worktree vào thay đổi này.
