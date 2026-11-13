# Trang quản trị và phân quyền GAVIX — 2026-11-13

## Phạm vi và quyết định

Yêu cầu: đưa giao diện đã duyệt lên Home Server, thêm trang admin và quản lý vai trò. Giữ PostgreSQL; không chuyển sang H2. Admin production đã được chủ dự án cấp; bản phát hành không seed tài khoản hoặc tự cấp quyền.

- `/vi/admin`, `/en/admin`: tổng quan số tài khoản, tìm theo email/tên/handle, lọc vai trò, phân trang 25, sửa quyền và xem nhật ký. Có liên kết đến kiểm duyệt hiện có.
- USER bắt buộc; CREATOR quản lý game của mình; MODERATOR xử lý game/báo cáo; ADMIN được quản lý vai trò. Frontend chỉ hiển thị điều khiển; backend là ranh giới bảo mật.
- Không sửa vai trò của chính mình. Cấp thêm quyền cần tài khoản ACTIVE có email đã xác minh. Thu hồi quyền vẫn cho phép với tài khoản không đủ điều kiện nhận thêm quyền.
- Cập nhật dùng If-Match, kiểm tra lại actor trong transaction; stale version trả 412. Advisory transaction lock và khóa hàng theo UUID giữ an toàn khi hai admin sửa đồng thời. Không bỏ admin hợp lệ cuối cùng.
- Thay đổi thật tăng auth_version/lock_version, thu hồi toàn bộ phiên target, lưu actor/target/quyền trước-sau/lý do. No-op không đổi phiên/phiên bản hoặc ghi nhật ký. Trạng thái tài khoản chỉ đọc, không thêm xóa/khóa tài khoản ở slice này.
- Xác nhận hai bước trên UI; lý do 5–500 ký tự. Không lưu mật khẩu, token hoặc email trong nhật ký. API danh sách chỉ trả metadata cần thiết, không trả password hash/auth version.

## Module và migration

- Backend: `com.gavix.administration` (DTO, controller, repository, service); chỉ gọi identity repository để đọc/khóa tài khoản, dùng Spring session hiện hữu.
- Contract duy nhất `packages/api-contract/openapi.yaml` v0.5.0; chạy `pnpm contracts:generate` khi sửa.
- Flyway mới: `db/upgrade/V202611130004__admin_role_audit.sql`. Không sửa initializer/migration lịch sử. Cả hai lịch sử Flyway phải nâng cấp được.
- Frontend: `components/admin`, `lib/admin-i18n.ts`; strings vi/en tập trung, CSS module. Không có runtime mock login/seed admin.
- Không thêm dependency, config hoặc Redis. Không đụng OAuth/Turnstile/SMTP thật.

## API

| Method | URL sau `/api/v1` | Quyền |
| --- | --- | --- |
| GET | `/admin/overview` | ADMIN |
| GET | `/admin/users?q=&role=&page=0` | ADMIN |
| GET | `/admin/users/{id}` | ADMIN, ETag |
| PATCH | `/admin/users/{id}/roles` | ADMIN, CSRF, Origin, If-Match |
| GET | `/admin/audit?page=0` | ADMIN |

Body PATCH: `{ "roles": ["USER", "CREATOR"], "reason": "Phân công xuất bản game" }`.

Codes: ADMIN_VERSION_REQUIRED (428), ADMIN_VERSION_CONFLICT (412), ADMIN_SELF_CHANGE_FORBIDDEN / ADMIN_TARGET_NOT_ELIGIBLE / ADMIN_LAST_ADMIN (409), ADMIN_INVALID_ROLES / VALIDATION_FAILED (422), ADMIN_USER_NOT_FOUND (404). 401/403 cho session/quyền không hợp lệ. Các route admin chưa triển khai vẫn deny-all.

## Kiểm thử và bàn giao

- FE: contract generate/check, strict TypeScript, lint, Vitest, production build.
- PostgreSQL/MockMvc: guest/user/moderator denied; CSRF/Origin; version và input; self-edit; target không đủ điều kiện; atomic audit/revoke; no-op; paging/filter; hai writer; hai admin thu hồi quyền nhau.
- Cookie HTTP thật trong test identity: sửa quyền -> cookie target cũ hết hiệu lực, actor vẫn đăng nhập, target đăng nhập lại nhận quyền mới. Mock principal trong test khác chỉ là fixture kiểm thử, không chứng minh OAuth live login.
- Docker local chưa chạy; suite PostgreSQL chạy trong GitHub Actions với Java 21/PostgreSQL riêng, không dùng DB production.
- UI kiểm tra desktop/mobile và các trạng thái lỗi/không quyền. Mọi fixture UI chỉ ở `.local/`, không nằm trong ứng dụng hoặc image phát hành.
- Đối chiếu CI và production cuối cùng trong PR; không suy luận đã live chỉ từ build thành công.

## Vận hành / rollback

Trước deploy phải có backup của pipeline. Flyway thêm bảng audit; rollback image không xóa bảng hoặc hạ schema. Nhật ký không có endpoint update/delete. Đây là log ứng dụng trong DB, chưa phải hệ lưu trữ chống sửa bởi DBA. Sao lưu và giới hạn quyền DB theo chính sách hiện có; không ghi lý do chứa bí mật.

D1: UI và i18n. D2: service/quyền/API/migration. D3: CI, thử luồng quyền và backup/restore. Thay đổi quyền thật do chủ dự án/admin thực hiện; nghiệm thu trên prod ưu tiên chỉ đọc, không cấp quyền thử cho user thật.
