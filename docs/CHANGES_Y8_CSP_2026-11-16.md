# Y8 Vietnamese embed redirect — 16/11/2026

Task `Y8-CSP01`, owner D1. Nhánh `codex/fix-y8-vietnamese-csp`. Chủ dự án yêu cầu tạo nhánh, sửa lỗi, merge `main` và theo dõi CI/release tới khi pass.

## Lỗi và thay đổi

DevTools MCP xác nhận Animal Jigsaw Puzzle và World Flags Quiz trên domain thật bị `ERR_BLOCKED_BY_CSP`: phiên Y8 điều hướng iframe sang `vi.y8.com`, nhưng `frame-src` của GAVIX chỉ có URL embed trên `y8.com` và `www.y8.com`. Phiên sạch dừng ở `www.y8.com` nên không tái hiện.

- Thêm URL `https://vi.y8.com/embed/<game-id>` vào CSP của đúng game đã duyệt, trên cả route GAVIX `vi` và `en` vì locale Y8 độc lập với locale trang.
- Giữ kiểm định catalog, đường dẫn embed theo game, HTTPS, sandbox và permissions hiện tại. Không thêm wildcard, quyền popup/navigation hoặc nguồn Y8 trên account/admin/catalog.
- Bổ sung regression tests cho cả hai locale, mọi game trong snapshot và các đường dẫn không hợp lệ. Tests thất bại trên code cũ trước khi áp bản sửa.

## Kiểm chứng

- Frontend: 46 tests/14 files pass; ESLint, TypeScript, production build và OpenAPI/generated contract check pass.
- Local dùng Node 24.21.0 đã có trên máy; CI dùng Node 24.18.0 theo `.node-version`. Không thay runtime pin hay lockfile.
- Response header production local của hai trang game có đủ ba URL embed; `/vi/login` và `/vi/demo/html5` vẫn chỉ cho Cloudflare trong `frame-src`.
- Edge thật qua Chrome DevTools MCP, production build local: desktop 1440×1000, Animal Jigsaw Puzzle đi qua `y8.com` (301) → `www.y8.com` (302) → `vi.y8.com` (200) → storage (200), hiển thị màn chọn level. Mobile emulation 390×844, route GAVIX tiếng Anh của World Flags Quiz cũng chuyển sang `vi.y8.com` (200), storage (200), hiển thị câu hỏi và các nút trả lời, không còn lỗi `frame-src`.
- Direct Python Playwright/Chrome, context mới `vi-VN`, viewport 390×844 có touch: chạm Chơi tải frame `vi.y8.com` và storage thật, không lỗi CSP; `scrollWidth = innerWidth = 390`, chạm Dừng gỡ iframe. Ảnh chụp ở màn tải Y8, không ghi nhận là hoàn thành gameplay mobile.
- Backend local không chạy nên `/api/v1/auth/session` báo 500; provider có cảnh báo cookie/tracking và trạng thái OAuth riêng. Không thay đổi auth/cookie/sandbox để che các cảnh báo này. Kiểm tra này xác minh sửa lỗi CSP, không chứng nhận mọi luồng tài khoản/quảng cáo của Y8.
- Bằng chứng local: `%TEMP%/gavix-y8-csp-fixed-HEdiPQ` (MCP) và `%TEMP%/gavix-y8-csp-mobile-uozqmga7` (Playwright); không commit dữ liệu phiên trình duyệt. CI/release được theo dõi trên commit thực tế của PR/main và liên kết trong báo cáo bàn giao.

## Config, migration và rollback

Không thêm biến môi trường, dependency, migration hoặc thay đổi backend. `proxy.ts` dùng helper CSP hiện có. Rollback bằng revert commit ứng dụng; không có thao tác DB.

Merge `main` kích hoạt workflow `Publish Gavix images`, kiểm tra và xuất bản container đã xác minh. Workflow hiện tại không tự cập nhật website/VPS; merge và image publication không phải bằng chứng domain đang chạy bản sửa. Run URL và commit SHA thực tế được ghi trong PR/báo cáo bàn giao.
