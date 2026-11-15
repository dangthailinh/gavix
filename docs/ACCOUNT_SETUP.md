# GAVIX — Chạy account platform đã hợp nhất

Backend duy nhất `apps/backend`, FE `apps/web`, contract `packages/api-contract/openapi.yaml`. Hướng dẫn này thay setup H2 trước đây. Đọc [bàn giao nhóm](HANDOFF_TEAM_3.md), [thay đổi](CHANGES_2026-11-12.md), [migration](MIGRATIONS.md).

## Môi trường và local

Node 24.18.0, pnpm 11.25.0, Java 21, Maven Wrapper 3.9.16, PostgreSQL 18.6. Docker chạy trước `mvnw verify`; test tự tạo DB riêng. Root `.env` dùng cho Compose. `apps/backend/.env.example` mô tả biến backend; Spring **không tự nạp file này**.

```powershell
# Root: copy .env.example -> .env, đặt password local rồi chạy database.
docker compose --env-file .env -f infra/compose/dev.yaml up -d postgres

# Terminal backend, đặt cùng password vừa chọn; không dùng nguyên placeholder này.
$env:DATABASE_PASSWORD = 'YOUR_LOCAL_PASSWORD'
$env:DATABASE_URL = 'jdbc:postgresql://127.0.0.1:5433/gavix'
$env:DATABASE_USERNAME = 'gavix'
$env:GAVIX_PUBLIC_ORIGIN = 'http://127.0.0.1:3000'
cd apps/backend
./mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=local'
```

Terminal root khác: `pnpm install --frozen-lockfile --ignore-scripts`, `pnpm dev`. Dùng nhất quán `127.0.0.1`, không trộn localhost trong browser/callback/Origin. Local cookie `gavix-local-session`, Secure=false cho HTTP. Production bỏ local profile, dùng HTTPS, `__Host-gavix-session`, Secure/HttpOnly/SameSite=Lax/Path=/, không Domain.

## Swagger UI

Local profile và Compose bật Swagger mặc định. Mở cùng origin đang dùng cho ứng dụng:

- Next.js local: `http://127.0.0.1:3000/swagger-ui/index.html`.
- Docker/Nginx local: `http://127.0.0.1:8088/swagger-ui/index.html` (thay port nếu đã cấu hình).
- Backend trực tiếp: `http://127.0.0.1:8080/swagger-ui/index.html`; để thử mutation qua URL này, đặt `GAVIX_PUBLIC_ORIGIN=http://127.0.0.1:8080` và cấu hình cookie local.

`/swagger-ui` và `/swagger-ui.html` chuyển tới trang trên. `/v3/api-docs.yaml` phục vụ nguyên bản `packages/api-contract/openapi.yaml` được đóng gói lúc build; không sinh contract thứ hai. Swagger UI 5.34.1 được đóng gói bằng WebJar, không tải CDN hoặc gửi spec tới validator ngoài. Khi sửa contract, build lại backend.

“Try it out” dùng session cookie của origin hiện tại. Với POST/PUT/PATCH/DELETE, UI tự lấy CSRF mới trước mỗi request; header Origin do trình duyệt gửi. Các ô Origin/CSRF được điền sẵn để vượt qua bước kiểm tra trường bắt buộc của Swagger; CSRF hiển thị chỉ là placeholder, được thay bằng token thật khi gửi. Những giá trị khác như `If-Match` vẫn phải nhập đúng. API riêng tư vẫn yêu cầu đăng nhập, password vẫn tắt mặc định và OAuth vẫn cần credentials thật. Có thể thử GET `/auth/providers` và `/auth/session` khi chưa đăng nhập.

`GAVIX_SWAGGER_ENABLED=false` tắt cả UI và YAML. Ngoài local profile/Compose, mặc định là false; chỉ bật ở môi trường muốn công khai tài liệu. Không dùng trang này để bỏ qua CSRF hoặc giả lập OAuth. Tham khảo [cấu hình Swagger UI](https://swagger.io/docs/open-source-tools/swagger-ui/usage/configuration/).

## OAuth thật

Chưa có credentials của chủ dự án. Cả hai biến trống thì provider disabled; chỉ đặt một nửa sẽ fail startup.

| Provider | Biến server | Callback local đăng ký |
|---|---|---|
| Google | GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET | `http://127.0.0.1:3000/login/oauth2/code/google` |
| GitHub | GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET | `http://127.0.0.1:3000/login/oauth2/code/github` |

Với stack local, đổi origin/callback sang port 8088. Compose mặc định không inject credentials; dùng override environment riêng bị ignore. Staging/production phải đăng ký callback HTTPS đúng origin sở hữu thật. Không suy callback từ Host hoặc forwarded header của client.

OAuth dùng state/PKCE, Google OIDC và provider+immutable subject; không lưu provider access token vào session. Account/link mới cần verified email; identity đã biết tiếp tục nhận diện bằng subject. Success về allowlist nội bộ theo locale `vi|en`: `account`, `library`, `studio`, `profile`, `profile/settings`, `friends`, `notifications`, `u/{handle}` và `profiles/{uuid}`; handle/UUID được kiểm định, không nhận query hoặc URL ngoài. Failure luồng UI về localized login. Explicit linking yêu cầu session recent/verified; UI link mới chưa có.

Từ AU09/AU10, Google và GitHub chưa liên kết sẽ tự thêm phương thức đăng nhập vào tài khoản GAVIX có cùng email đã xác minh, với điều kiện provider chứng thực quyền sở hữu email:

- GitHub: email **primary + verified** từ GitHub API.
- Google: `email_verified=true` trong ID token đã được Spring Security kiểm chữ ký/issuer/audience/expiry/nonce, và email Gmail hoặc có `hd` của Google Workspace. Không lấy email liên kết từ UserInfo ghi đè ID token. Với địa chỉ bên ngoài Google không có `hd`, `email_verified` có thể là xác minh lịch sử; vẫn cần explicit link từ tài khoản đã đăng nhập. Xem [hướng dẫn xác minh Google ID token](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

Đối chiếu email không phân biệt hoa/thường theo normalization hiện có. Tài khoản GAVIX phải ACTIVE và đã xác minh email. Giữ nguyên UUID, hồ sơ, mật khẩu, quyền và dữ liệu; không ghi đè identity khác cùng provider đã liên kết. Hai callback đồng thời được xử lý trong transaction với khóa tài khoản. Identity đã biết luôn đăng nhập đúng chủ sở hữu theo subject, kể cả khi email thay đổi/không còn được trả về. Không cần biến môi trường, migration hoặc sửa FE cho thay đổi này; xem [ADR-010](DECISIONS.md#adr-010--github-tự-liên-kết-theo-email-đã-xác-minh) và phần bổ sung AU10 trong đó.

## Contract FE

Base `/api/v1`. Mọi mutation cần Origin đúng `GAVIX_PUBLIC_ORIGIN` và CSRF của chính cookie. Lấy CSRF mới sau login/logout.

| Method/path | Hành vi |
|---|---|
| GET `/auth/providers` | Mảng `{id,enabled}`, không credentials |
| GET `/auth/csrf` | `{headerName,token}` |
| POST `/auth/oauth/{provider}` | `{locale,returnTo}` → authorizationUrl; 409 nếu đã signed-in |
| GET `/auth/session` | Guest 200 `{authenticated:false,user:null}`; signed-in có Account |
| DELETE `/auth/session` | 204, thu hồi session/cookie; guest có CSRF cũng 204 |
| GET `/me` | Profile + ETag version |
| PATCH `/me` | If-Match bắt buộc; owner từ principal; 412 stale version, 409 handle taken |
| GET `/me/connections` | Provider + connectedAt; không subject/token/email |

Account có `id,handle,displayName,bio,locale,createdAt,version,email,emailVerified,roles,status`. Email có thể NULL cho legacy. Đây là private DTO, không phải public profile. Name tối đa 80, bio 1000. FE dùng type sinh từ OpenAPI.

Profile/social API bổ sung: [PROFILE_API.md](PROFILE_API.md), [giao diện và QA](PROFILE_UI.md). Public profile dùng DTO riêng; settings và avatar/banner cùng ETag với `/me`. Profile bị moderation không được chỉnh qua API cũ để tái xuất hiện. Creator/community projection áp privacy và moderation. Mở `/vi/profile`, `/vi/profile/settings`, `/vi/friends` hoặc `/vi/notifications`; account cũ dẫn tới trình chỉnh hồ sơ mới và giữ quản lý kết nối/bảo mật.

Session idle thường 30 phút/privileged 15 phút; absolute TTL thường 7 ngày/privileged 8 giờ. Auth version, role và suspension được kiểm tra theo request. FE resync khi focus/visibility/401. API alias `/auth/oauth2/providers` và `/auth/oauth2/{provider}/authorization` giữ cho compatibility/link; client mới dùng contract UI thống nhất.

## Password/email

UI registration/login/verify/reset vi/en và Cloudflare Turnstile đã được bổ sung. **GAVIX_PASSWORD_AUTH_ENABLED=false, MAIL_JOBS_ENABLED=false mặc định**; password endpoints trả `404 FEATURE_DISABLED`. Đọc [cấu hình password/Turnstile](PASSWORD_AUTH_SETUP.md) và [change log](CHANGES_ACCOUNT_2026-11-12.md). Cần keys, SMTP, peer review và nghiệm thu live trước khi bật công khai; không bật chỉ để tạo account mẫu.

Test profile bật password để kiểm chứng session thật; provider fixture chỉ ở test source. Không có mock/bypass login trong runtime. Mail worker chỉ tự poll khi cả hai cờ bật; cấu hình SMTP theo `.env.example`.

## Proxy/container

Chạy `mvnw verify` để kiểm backend trước PR. Dockerfile build source bằng Maven Wrapper; Compose không cần jar build sẵn trên host. Frontend Dockerfile tự install/build trong Linux để không mang pnpm junction/native module Windows sang container; `pnpm build` ở host vẫn là kiểm tra FE trước PR. API/web chạy non-root và không publish port; Nginx publish loopback 8088. Stack là local integration, không phải production TLS.

Spring native forwarding mặc định **không tin proxy nào** (`GAVIX_TRUSTED_PROXY_REGEX=^$`). Stack tin riêng IP Nginx `172.30.73.10`; Nginx overwrite X-Forwarded-For/Proto, bỏ Forwarded và log URI không có query OAuth. Đổi subnet/proxy phải đổi regex và test cùng PR; không dùng regex rỗng/tin mọi IP. Production cần cấu hình TLS và đánh giá CDN/proxy chain.

`ProxyRateLimitTests` dùng HTTP thật để kiểm tra tách bucket giữa hai client qua trusted proxy và chống giả XFF khi kết nối trực tiếp. `MigrationUpgradeTests` kiểm hai history. `OAuthRoundTripTests` kiểm code exchange/PKCE/JWT với provider HTTP fixture; không đại diện live Google/GitHub.
