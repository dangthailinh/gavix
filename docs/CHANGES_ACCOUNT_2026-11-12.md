# Thay đổi tài khoản — 12/11/2026

Yêu cầu: thêm tài khoản email/mật khẩu bên cạnh Google/GitHub và Cloudflare Turnstile chống bot. Branch `codex/password-auth-turnstile`, base main `6440217`; độc lập PR #7 Drive. Chưa cấu hình key/SMTP thật, chưa triển khai production.

## Thay đổi

- Giữ backend identity hiện có: Argon2, mail jobs/token, session cookie HttpOnly, CSRF/Origin, thu hồi phiên khi reset. Thêm `/auth/config`, Turnstile Siteverify và replay guard PostgreSQL.
- Bảo vệ đăng ký/login/resend/reset-request bằng token, action và hostname; không chấp nhận gửi lại token sau sai mật khẩu. Giữ giới hạn IP/email; secret không vào client hay logs.
- UI vi/en: đăng ký, login, quên mật khẩu, xác minh email, đặt mật khẩu mới, thông báo chưa cấu hình, show/hide password, xác nhận mật khẩu, email status/resend trong tài khoản. Google/GitHub giữ nguyên.
- Token email trong fragment được đọc rồi xóa khỏi URL, submit chủ động; không tự tiêu thụ khi mở liên kết. ReturnTo chỉ cho account/library/studio đúng locale.
- Contract/header/generated types, env examples, Compose, thông tin privacy và runbook được cập nhật. Không thêm dependency frontend/backend.
- Self-review: sửa đăng ký trùng public handle để trả 409 HANDLE_TAKEN thay vì báo kiểm tra mail dù không tạo account; duplicate email vẫn phản hồi chung. Chặn gửi xác minh cho legacy account thiếu email để không tạo mail job hỏng.

## Kiểm chứng

- Local: lint, TypeScript, build, contract check và production dependency audit pass; 4 FE tests, 6 Siteverify protocol tests pass.
- CI đầu [43255967157](https://github.com/dangthailinh/gavix/actions/runs/43255967157): 49 backend tests + container smoke pass. Hai test thêm sau self-review đưa tổng lên 51. Lượt kế phát hiện assertion so nguyên Problem JSON có requestId thay đổi; đã sửa so status/code ổn định, giữ kiểm chứng không lộ email. Không bỏ test hoặc tắt gate.
- Browser thật (Edge, Next production build, API fixture riêng trong `.local/`, Cloudflare test key): đăng ký báo password mismatch, phản hồi CHECK_EMAIL, login sai mật khẩu và reset challenge, form quên mật khẩu, verify success/expired, reset form/missing-token, account security/resend. Token fragment được xóa khỏi URL. Không có lỗi CSP/console trên các lượt quan sát.
- Desktop 1440px; mobile 390px và 320px. Phát hiện widget flexible có min-width 300 làm tràn ở 320px; đã dùng ResizeObserver chuyển compact và thu hồi token khi đổi kích thước. Kiểm lại 320px: scrollWidth 305 trong viewport 320, widget phát token test thành công. 390px không tràn ngang.
- CI trên commit cuối được liên kết tại PR #8; chỉ bàn giao khi quality xanh. Browser fixture không lưu account/mật khẩu, không gửi email và không nằm trong runtime/commit. Local Docker không chạy; theo lựa chọn chủ dự án, PostgreSQL/Testcontainers kiểm trên GitHub Actions. Protocol tests dùng HTTP server thật với dữ liệu fixture, không phải Cloudflare production. Browser QA có thể dùng fixture API và test sitekey riêng, không coi đó là đăng nhập/SMTP live.

## Handoff / việc còn lại

| Task | Owner | Dependency | Deliverable / acceptance | Status |
|---|---|---|---|---|
| ACCOUNT01 | D2 | API contract | Siteverify fail-closed; DB chặn replay; lỗi không tạo user/session | IMPLEMENTED, chờ peer review |
| ACCOUNT02 | D1 | ACCOUNT01 | Form vi/en, CSRF, error/expiry/retry, desktop/mobile | IMPLEMENTED, browser pass, chờ peer review |
| ACCOUNT03 | D3 | ACCOUNT01/02, keys + SMTP | Cấu hình staging và chạy live register/verify/reset/logout | TODO, cần cấu hình ngoài repo |
| ACCOUNT04 | D2 | Review PR #7 và account PR | Chốt migration 004 → 005, rebase và CI trên bản tích hợp | TODO trước deploy |

Auth/schema/contract cần peer review D1/D2 theo HANDOFF_TEAM_3.md. Không tự merge/publish production. D3 không bật password nếu SMTP/Turnstile chưa kiểm chứng. D2 đọc [PASSWORD_AUTH_SETUP.md](PASSWORD_AUTH_SETUP.md) trước đổi hostname, rate limit hoặc migration. Một instance API là giả định hiện tại; chia sẻ rate limit trước scale-out.
