# GAVIX — Authentication API

Backend Java 21 / Spring Boot 4.1.2, PostgreSQL, Spring Session JDBC. Phạm vi hiện tại: đăng ký/đăng nhập email–mật khẩu, xác minh email, đặt lại mật khẩu, logout, `/me`, đăng nhập và liên kết Google/GitHub. Frontend, chỉnh sửa profile và admin MFA chưa thuộc thay đổi này. `/api/v1/admin/**` bị chặn cho đến khi triển khai perimeter.

## Chạy local

**Chạy bằng Docker:** từ root repository, làm theo [docs/DOCKER.md](../docs/DOCKER.md). Dockerfile multi-stage build bằng Java 21/Maven Wrapper; Compose tự tạo PostgreSQL, SMTP, proxy và chạy Flyway. Không cần JDK trên host. Bộ test có Compose riêng, không dùng dữ liệu phát triển.

Cần JDK 21+, PostgreSQL và SMTP test (ví dụ Mailpit). Tạo database riêng, tài khoản DB có quyền chạy Flyway. Không dùng database production để kiểm thử.

Xem [.env.example](.env.example), khai báo biến môi trường bằng shell/IDE; Spring Boot **không tự đọc** file `.env`. Ví dụ PowerShell trong thư mục `backend`:

```powershell
$env:JAVA_HOME='C:\Program Files\Microsoft\jdk-21.0.11.10-hotspot'
$env:DATABASE_URL='jdbc:postgresql://localhost:5432/gavix'
$env:DATABASE_USERNAME='gavix'
$env:DATABASE_PASSWORD='<local-database-password>'
$env:APP_ORIGIN='http://localhost:8080'
$env:COOKIE_SECURE='false'
$env:SMTP_HOST='localhost'
$env:SMTP_PORT='1025'
.\mvnw.cmd spring-boot:run
```

Flyway tạo identity schema và schema Spring Session chính thức từ thư viện 4.1.1. Không dùng Hibernate tự sửa schema. Cookie mặc định `Secure=true`; chỉ tắt ở local HTTP. `APP_ORIGIN` phải là origin chính xác, không có dấu `/` cuối. Web và API cần cùng origin khi tích hợp frontend.

## API và tích hợp frontend

1. `GET /api/v1/auth/csrf`, giữ cookie và lấy `{token,headerName}`.
2. Mọi POST/DELETE gửi `Origin: <APP_ORIGIN>`, `X-CSRF-TOKEN: <token>` và cookie. Browser tự gửi Origin; curl/client test phải gửi rõ.
3. Sau login/logout/OAuth, lấy lại CSRF token. Không lưu session/token đăng nhập trong localStorage.
4. `GET /api/v1/me` trả user hiện tại; khách trả `401`. Auth/private responses dùng `no-store`.

| Method | Path (sau `/api/v1`) | Body | Thành công |
|---|---|---|---|
| GET | `/auth/csrf` | — | 200 `{token,headerName}` |
| POST | `/auth/registrations` | `{email,password,handle,locale}` | 202 `CHECK_EMAIL` |
| POST | `/auth/sessions` | `{email,password}` | 200 UserPrivate + session cookie |
| DELETE | `/auth/session` | — | 204 + xóa cookie |
| GET | `/me` | — | 200 UserPrivate + ETag |
| POST | `/auth/email-verifications` | `{token}` | 204 |
| POST | `/auth/verification-requests` | —; phải login | 202 `CHECK_EMAIL` |
| POST | `/auth/password-reset-requests` | `{email,locale}` | 202 `CHECK_EMAIL` |
| POST | `/auth/password-resets` | `{token,newPassword}` | 204 |
| GET | `/auth/oauth2/providers` | — | 200 `{providers:[...]}` |
| POST | `/auth/oauth2/{provider}/authorization` | `{locale,link:false}` | 200 `{authorizationUrl}` |

`locale` là `vi` hoặc `en`; handle `[a-z0-9_]{3,32}`. Email normalize bằng trim/lowercase, giữ nguyên dấu chấm và plus-address. Password 12–128 ký tự, không trim; có danh sách chặn local tối thiểu và chặn chuỗi lặp một ký tự. Registration không tự login/cấp CREATOR. Xung đột email hoặc handle đều trả `CHECK_EMAIL` và không sửa tài khoản cũ; phản hồi khác nhau giữa hai trường hợp có thể làm lộ email đã đăng ký. Input ngoài schema bị 400; lỗi validation 422; lỗi đăng nhập luôn `INVALID_CREDENTIALS`; lỗi có dạng Problem Details và `code` để FE dịch.

Email verification và reset được enqueue cùng transaction với thay đổi nghiệp vụ. Worker lấy một job mỗi 5 giây, retry SMTP mỗi 5 phút tối đa 8 lần; job lỗi giữ tối đa 7 ngày để operator kiểm tra `attempts=8`. Không có raw token trong database/log. Link email dùng fragment `/{locale}/auth/verify#token=...` hoặc `/reset#token=...`; frontend cần đọc fragment, xóa khỏi thanh địa chỉ, rồi POST token. Hiện chưa có frontend xử lý các link này. Token verification sống 24 giờ, reset 30 phút, dùng một lần. Nếu process crash sau gửi email nhưng trước DB commit, link từ lần gửi đó có thể không hợp lệ; retry gửi link mới.

## Google và GitHub

Tạo OAuth client trong tài khoản của chủ dự án và đặt biến môi trường. Thiếu cả hai biến thì provider bị tắt; chỉ có một biến thì ứng dụng báo lỗi cấu hình khi khởi động.

| Provider | Biến môi trường | Callback local phải đăng ký |
|---|---|---|
| Google OAuth client loại Web application | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `http://localhost:8080/login/oauth2/code/google` |
| GitHub OAuth App | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `http://localhost:8080/login/oauth2/code/github` |

Callback trên môi trường thật là `<APP_ORIGIN>/login/oauth2/code/{provider}`. Không lấy callback từ Host/X-Forwarded-* do client gửi. Google dùng OIDC `openid profile email`; GitHub dùng `read:user user:email`, chọn email **primary + verified** từ `/user/emails`, kể cả khi email profile private. Tài khoản dùng `sub` Google hoặc ID GitHub, không dùng username/email làm khóa provider. Spring Security xử lý state, PKCE, OIDC nonce và kiểm tra ID token.

Luồng FE: lấy CSRF → POST authorization với `link:false` → điều hướng tab đến `authorizationUrl` cùng origin → provider consent → callback → redirect cố định `/api/v1/me`. Không nhận `returnTo` tùy ý và không trả access token/ID token ra frontend. Provider tokens chỉ dùng trong request đăng nhập, không lưu vào session/DB.

OAuth mới tạo USER đã xác minh email, handle tự sinh `user_<id>`, không có mật khẩu. Có thể đặt mật khẩu qua luồng reset email. Khi email trùng tài khoản cũ, trả `409 OAUTH_ACCOUNT_LINK_REQUIRED`, **không tự gộp**. Đăng nhập tài khoản cũ, xác minh email rồi POST authorization với `link:true`; phiên phải được xác thực trong 10 phút gần nhất. Intent OAuth sống 5 phút và gắn session. Liên kết thành công đổi session; một provider identity chỉ thuộc một user, mỗi user có tối đa một identity/provider. Không có API unlink ở phạm vi hiện tại.

Lỗi/cancel OAuth trả Problem Details `OAUTH_LOGIN_FAILED` và xóa phiên hiện tại. Thiếu email đã xác minh trả `OAUTH_VERIFIED_EMAIL_REQUIRED`. Khi link identity đã thuộc user khác trả `OAUTH_IDENTITY_IN_USE`. Frontend cần xử lý các mã này khi được triển khai.

## Bảo mật và vận hành

- Argon2id: memory 19 MiB, iterations 2, parallelism 1; cần benchmark lại trên máy triển khai. Không coi danh sách common password tối thiểu hiện tại là corpus đầy đủ.
- Session host-only, HttpOnly, SameSite=Lax; idle 30 phút, absolute 7 ngày. ADMIN/MODERATOR idle 15 phút, absolute 8 giờ. Mỗi request xác minh status, auth version và roles với DB. Reset tăng auth version và xóa mọi session; suspend/đổi role làm phiên cũ bị từ chối ở request tiếp theo.
- Login giới hạn 5 lần sai/account và 20/IP trong 15 phút (request đang xử lý tạm tính vào hạn mức). Registration/reset/verification 5/giờ/IP; OAuth start 20/15 phút/IP; token consume 30/phút/IP. `429` kèm `Retry-After`. Limiter local giới hạn 20.000 bucket; **chỉ chạy một API replica** trước khi chuyển sang shared limiter.
- IP là remote peer của servlet, không tin `X-Forwarded-For`. Reverse proxy phải cấu hình trusted forwarding tại container/ingress trước khi dùng hạn mức theo IP thực; nếu chưa cấu hình, các client chung proxy sẽ chung hạn mức IP.
- Không bật CORS cross-origin. Unsafe request cần đúng Origin + CSRF. Đường dẫn callback OAuth GET có state/PKCE riêng.
- Theo dõi job `attempts=8`, SMTP/DB health, auth failure/429; không log request body/password/cookie/code OAuth. Dọn session mỗi giờ, token hết hạn sau thêm 24 giờ.

## Kiểm thử

```powershell
# Mặc định cần Docker; Testcontainers tự tạo PostgreSQL cô lập.
.\mvnw.cmd verify
# Nếu có PostgreSQL riêng cho test (bộ test sẽ TRUNCATE các bảng auth):
$env:TEST_DATABASE_URL='jdbc:postgresql://localhost:55437/gavix_auth_test'
$env:TEST_DATABASE_USERNAME='gavix'
$env:TEST_DATABASE_PASSWORD=''
.\mvnw.cmd verify
```

Database test phải có tên kết thúc `_test`; không trỏ vào dữ liệu cần giữ. Suite chạy full Spring Security filter chain + Spring Session JDBC + Flyway/PostgreSQL, SMTP được thay bằng mail sink trong test. OAuth có HTTP provider fixture cục bộ: code exchange kiểm tra PKCE, userinfo, private email GitHub, JWKS và Google ID token ký RSA, nonce sai, state replay; kiểm tra session không lưu provider token. Những test này không thay thế việc nghiệm thu consent/callback thực với client credentials Google/GitHub.

Tham chiếu: [Spring Security OAuth2](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/advanced.html), [CSRF/session lifecycle](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html), [Google OIDC](https://developers.google.com/identity/openid-connect/openid-connect), [GitHub verified emails](https://docs.github.com/en/rest/users/emails).
