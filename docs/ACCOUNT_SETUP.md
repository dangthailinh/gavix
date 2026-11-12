# GAVIX — Chạy UI và kết nối tài khoản

## Phạm vi thực tế

Ngày 12/11/2026. Frontend Next.js ở `apps/web`, backend Spring Boot ở `apps/backend`. `packages/api-contract/openapi.yaml` chỉ mô tả account slice đã triển khai. Các API game trong API.md vẫn là thiết kế tương lai. Không có local-password login, provider linking, payment hoặc launcher.

Google/GitHub thiếu một trong hai client ID/secret thì provider đó trả `enabled:false`; UI hiển thị sắp mở. Không đưa token vào localStorage, URL frontend hoặc log. Session lưu JDBC; cookie local `gavix-local-session`, production `__Host-gavix-session`, Path=/, HttpOnly, SameSite=Lax, Secure khi không dùng profile local.

## Local

Lệnh chạy/test ở README root. Dùng nhất quán `http://127.0.0.1:3000`, không trộn localhost và 127.0.0.1 vì cookie và callback khác nhau. Next đọc `apps/web/.env.local` nếu cần đổi `GAVIX_API_INTERNAL_URL`. Spring **không tự đọc `.env`**; `.env.example` là mẫu, cần export environment vào terminal chạy backend hoặc cấu hình secret của hosting sau này.

`GAVIX_PUBLIC_ORIGIN` là origin được tin cậy, không có slash cuối. Không lấy redirect origin từ Host/X-Forwarded-Host do client đưa vào. Reverse proxy tương lai phải chuyển nguyên đường dẫn `/api`, `/oauth2`, `/login/oauth2` về Spring. Không public cổng 8080.

## Google

1. Tạo Google Cloud project và cấu hình OAuth consent screen. Khi ở chế độ testing, thêm tài khoản thử nghiệm cần dùng.
2. Tạo OAuth client loại Web application. Redirect URI local chính xác: `http://127.0.0.1:3000/login/oauth2/code/google`.
3. Đặt `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` trong environment backend. App chỉ xin `openid profile email`.
4. Restart backend. GET `/api/v1/auth/providers` phải báo Google enabled. Đăng nhập từ UI, kiểm tra callback và hồ sơ.

Nguồn: [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect). Domain production cần callback HTTPS riêng và cấu hình consent phù hợp; không dùng credential test làm cấu hình production mặc định.

## GitHub

1. GitHub Settings → Developer settings → OAuth Apps → New OAuth App. Homepage local `http://127.0.0.1:3000`.
2. Authorization callback URL: `http://127.0.0.1:3000/login/oauth2/code/github`. Tạo app riêng cho local/staging/production để tránh đổi callback qua lại.
3. Đặt `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` trong environment backend và restart.
4. Scope chỉ `read:user user:email`. Không yêu cầu quyền repo. `id` của GitHub là subject, username có thể đổi. Email chỉ lưu khi API emails trả primary+verified; thiếu email vẫn đăng nhập được.

Nguồn: [GitHub OAuth authorization](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps), [Spring OAuth login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html). Không gửi client secret vào chat hoặc commit vào Git.

## Contract tài khoản

| Endpoint | Quyền/đầu vào | Kết quả |
|---|---|---|
| GET `/api/v1/auth/providers` | Public | Array `{id:google|github, enabled:boolean}` |
| GET `/api/v1/auth/csrf` | Public, tạo session nếu cần | `{headerName,token}`; token masked của Spring |
| POST `/api/v1/auth/oauth/{provider}` | CSRF header; JSON `{locale,returnTo}` | `{authorizationUrl}` cùng origin; 503 nếu thiếu cấu hình; 409 nếu đã đăng nhập |
| GET `/api/v1/auth/session` | Public | `{authenticated:false,user:null}` hoặc user; không trả provider token |
| DELETE `/api/v1/auth/session` | CSRF; idempotent | 204, invalidate session phía server |
| GET `/api/v1/me` | Session | Account + ETag `"<version>"` |
| PATCH `/api/v1/me` | Session, CSRF, If-Match `"<version>"` | Account + ETag mới; 428 thiếu version, 412 stale, 409 handle trùng, 400 input sai |
| GET `/api/v1/me/connections` | Session | Array `{provider,connectedAt}`; không có nút link/unlink ở slice này |

Account: `id`, `handle`, `displayName`, `bio`, `locale`, `createdAt`, `version`. PATCH chỉ nhận `handle` (3–32 lowercase/digit/underscore), `displayName` (1–60, không blank), `bio` (≤500, null thành chuỗi trống), `locale` (`vi|en`). Unknown properties bị từ chối. ID lấy từ principal server, không lấy từ body. Lỗi API dùng `code`, `status`; frontend map code ra vi/en, không hiện stack trace.

`returnTo` chỉ cho đường dẫn vi/en thuộc account/library/studio; đầu vào khác về account. Account linking là flow riêng cần reauthentication cả hai provider; tuyệt đối không tự gộp theo email.

## Schema và bảo mật hiện thực

Flyway V1 tạo `users` và `oauth_identities`, unique `(provider,subject)`, FK user và unique handle. V2 tạo Spring Session JDBC tables và index expiry/principal. Không lưu access/refresh token provider. Success handler đổi OAuth principal sang `GavixPrincipal(userId)`, role server `ROLE_USER`; email/claim không cấp quyền admin. Spring quản lý state, PKCE, Google nonce và session fixation strategy. Chỉ principal nhỏ được lưu lâu dài trong session.

Theo [Spring Boot Session](https://docs.spring.io/spring-boot/reference/web/spring-session.html), phải dùng **spring-boot-starter-session-jdbc** để bật auto-configuration Boot 4. Test bảo vệ sự tồn tại repository và HTTP round-trip session đã được bổ sung.

UI dùng CSP nonce cho script, frame/object bị chặn, form same-origin, ảnh chỉ self/blob/data. Style attributes được cho phép để hỗ trợ ảnh preview/React; script không dùng unsafe-inline. CSP dev cho unsafe-eval phục vụ Next; production không cho. Nguồn: [Next CSP](https://nextjs.org/docs/app/guides/content-security-policy).

## Gate còn lại trước production

- Có credentials thật: Google/GitHub approve/cancel/replay/expired-state, xác minh claim, session ID đổi sau login và logout E2E. Test boundary hiện tại **không thay thế** live-provider test.
- PostgreSQL thật: migration/concurrency/session persistence, index và rollback/backup. H2 chỉ phục vụ local/tests; Flyway hiện cảnh báo H2 2.4 mới hơn matrix đã xác minh 2.3.
- Rate limiting edge/API, session absolute expiry/revoke-all, suspend flow vận hành, audit log, xóa tài khoản và chính sách lưu dữ liệu cần hoàn thiện trong P1/P5.
- Thông tin đơn vị vận hành và policy chính thức; các trang policy hiện ghi rõ là bản phát triển.
- Catalog persistence/R2/quarantine/scan/moderation/delivery riêng origin vẫn theo roadmap. Không bật game runtime cùng platform origin.

Chủ dự án đã yêu cầu bàn giao source lên GitHub ngày 12/11/2026; xem [HANDOFF_DEVELOPER_2.md](HANDOFF_DEVELOPER_2.md). Website production chưa deploy. Kiểm tra `.env*`, `.local`, screenshot fixture và download không nằm trong Git trước khi mở PR.
