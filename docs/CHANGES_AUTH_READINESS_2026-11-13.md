# Hoàn thiện cấu hình đăng nhập mật khẩu — 13/11/2026

## Vấn đề và thay đổi

Form đăng ký/email login/verify/reset đã có nhưng production Compose cố định PASSWORD_AUTH và MAIL_JOBS=false, không chuyển Turnstile/SMTP/OAuth environment vào API. Vì vậy điền keys ở file operator vẫn chưa làm form khả dụng.

- Production nhận cấu hình từ operator; mặc định vẫn tắt. Secret chỉ tới API, không tới FE/proxy. Cặp Google/GitHub vẫn độc lập và có thể bổ sung sau.
- Backend kiểm điều kiện bật password trên HTTPS: mail worker hoạt động, SMTP/sender hết placeholder, TLS bắt buộc và kiểm hostname chứng chỉ; SMTP_AUTH cần cả username/password. Không kiểm qua mạng lúc startup và không khẳng định mail đã được gửi chỉ nhờ config hợp lệ.
- Thêm STARTTLS required, implicit TLS và certificate identity verification cho JavaMail. Không đổi DB/contract/login policy/role/rate limit.
- Test HTTP session + PostgreSQL + SMTP socket thật cho đăng ký/xác minh/login/logout/reset; Siteverify là HTTP fixture chỉ trong test source. Không có auth/provider bypass trong runtime.
- Thêm rendered-Compose check trong CI và mẫu environment production. Hướng dẫn Cloudflare/SMTP/live acceptance ở PASSWORD_AUTH_SETUP.md.

## Phân công và trạng thái

| Task | Owner | Dependency | Deliverable | Acceptance criteria | Status |
|---|---|---|---|---|---|
| A01 | D3 | main #9 | Compose env + mẫu production | Operator flags/keys tới API, mặc định off, không lộ sang web | VERIFIED local render |
| A02 | D2 | A01 | Startup guard + TLS | Thiếu mail/TLS/config bị từ chối trên HTTPS, local vẫn test được | VERIFIED 5 unit tests |
| A03 | D2 | A02 | HTTP/SMTP/PostgreSQL flow test | Register/verify/login/reset/logout và replay/session revoke pass | CI required on PR head |
| A04 | D1 | A01 + keys + SMTP | Nghiệm thu browser live | Turnstile và mail thật, desktop/mobile | PENDING external configuration |
| A05 | D3 | A01–A03 | Setup/rollback/change log | Người sau cấu hình mà không sửa code hoặc lộ secret | DOCUMENTED; peer review pending |

Local: 11 readiness/Turnstile tests pass, backend test compilation pass, OpenAPI current, production Compose render pass, 4 release/backup policy tests pass. Docker local chưa chạy; PostgreSQL/full regression chạy qua GitHub Actions như chủ dự án đã chọn. Xem PR Checks cho đúng SHA cuối trước merge.

## Giới hạn nghiệm thu

Chủ dự án chưa có SMTP và đang chuẩn bị keys. Chưa bật password production hoặc thay Cloudflare widget/quyền truy cập. Việc site còn sau Cloudflare Access độc lập với Turnstile trong form. Test fixtures không chứng minh Google/GitHub/SMTP/Turnstile live. Không thay migrations đã triển khai, không tự cấp quyền creator/admin.

Rollback: giữ feature flags false và trở lại bộ image đã được kiểm thử; giữ DB/account data. D2 review guard/mail policy, D3 review operator env; D1 kiểm form với runtime config true sau khi có cấu hình thật.
