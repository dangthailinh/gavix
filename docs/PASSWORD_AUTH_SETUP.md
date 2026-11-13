# Tài khoản email/mật khẩu và Cloudflare Turnstile

Owner: D2 backend, D1 giao diện, D3 cấu hình/QA. Google/GitHub vẫn dùng luồng OAuth hiện có; Turnstile không thay thế OAuth, CSRF hay giới hạn đăng nhập.

## Phạm vi

- `/vi|en/login`: email/mật khẩu và Google/GitHub khi provider khả dụng.
- `/vi|en/register`: email, username, mật khẩu 12–128 ký tự và xác nhận mật khẩu.
- `/vi|en/forgot-password`: yêu cầu email đặt lại mật khẩu, phản hồi chung cho email có/không tồn tại.
- `/vi|en/auth/verify#token=...` và `/auth/reset#token=...`: xác nhận chủ động; không tự POST khi trình duyệt/email scanner mở liên kết. Token được xóa khỏi thanh địa chỉ, giữ trong bộ nhớ; reload cần mở lại email.
- Account → Bảo mật: trạng thái xác minh, gửi lại email có Turnstile, liên kết khôi phục mật khẩu. Tài khoản chưa xác minh vẫn đăng nhập được nhưng không tự được cấp quyền creator/admin. Các tính năng nhạy cảm phải kiểm emailVerified và role ở server.
- Đặt lại mật khẩu thu hồi mọi session cũ. Không tự gộp tài khoản OAuth theo email. Khôi phục bằng email chứng minh quyền truy cập hộp thư, có thể thiết lập mật khẩu cho account OAuth có email hợp lệ; account legacy không có email không dùng được luồng này.

## Cấu hình

Mặc định `GAVIX_PASSWORD_AUTH_ENABLED=false`, `MAIL_JOBS_ENABLED=false`. Không có login giả trong runtime. `GET /api/v1/auth/config` cung cấp cờ khả dụng và **site key công khai** lúc runtime; FE không cần rebuild để đổi key. Secret chỉ thuộc backend.

1. Tạo widget **Managed** trong Cloudflare Turnstile. Allowlist đúng hostname của môi trường. Không bật Any Hostname hoặc pre-clearance cho slice này. Dùng widget/key riêng giữa staging và production.
2. Lưu `TURNSTILE_SITE_KEY` và `TURNSTILE_SECRET_KEY` bằng secret manager/environment của API; không gửi secret vào chat, commit hoặc đặt trong biến `NEXT_PUBLIC_*`.
3. Cấu hình `GAVIX_PUBLIC_ORIGIN`, SMTP_HOST/PORT/USERNAME/PASSWORD, SMTP_AUTH, SMTP_STARTTLS, MAIL_FROM. Production cần SMTP provider thật, tên miền gửi mail được xác thực và TLS. Stack local dùng Mailpit theo Compose.
4. Đặt **cả** `GAVIX_PASSWORD_AUTH_ENABLED=true` và `MAIL_JOBS_ENABLED=true` sau khi kiểm SMTP. Nếu thiếu Turnstile keys, backend từ chối khởi động khi bật password. Trên HTTPS, backend từ chối bật password nếu mail jobs tắt, SMTP host/sender còn là giá trị mẫu, SMTP thiếu TLS bắt buộc/kiểm tra hostname chứng chỉ hoặc thiếu credentials khi SMTP_AUTH=true. Khi bảo trì, tắt cả hai cờ. HTTP loopback vẫn cho test worker thủ công trong môi trường cách ly.
5. Chạy migration trên bản DB restore thử trước khi nâng môi trường dùng chung. Không chạy test suite lên DB chung. Xem phần thứ tự migration bên dưới.
6. Thử đăng ký → nhận mail → xác minh → đăng nhập → gửi reset → đặt mật khẩu mới → phiên cũ bị thu hồi. Sau đó mới mở cho người dùng.

Root `.env` được Compose đọc; Spring chạy trực tiếp không tự đọc `.env`, cần export biến qua shell/IDE. `infra/compose/stack.yaml` chuyển hai key tới API. SMTP của stack local cố định Mailpit; production dùng `infra/compose/compose.production.yaml` và mẫu `infra/compose/auth.production.env.example`, không tái sử dụng cookie HTTP/local profile. Manifest production truyền các cờ, Turnstile, SMTP và cặp OAuth từ environment; mặc định vẫn tắt, không có credentials cứng.

## Kiểm tra chống bot

Header `X-Turnstile-Token` bắt buộc cho:

| API POST | Turnstile action |
|---|---|
| `/auth/registrations` | `register` |
| `/auth/sessions` | `login` |
| `/auth/verification-requests` | `verify_email` |
| `/auth/password-reset-requests` | `reset_password` |

Server gọi Siteverify với token, secret và IP đã qua cấu hình trusted proxy hiện có. Kiểm `success`, hostname bằng hostname của PUBLIC_ORIGIN, action và thời gian challenge tối đa 5 phút (cho phép lệch tương lai 30 giây). Timeout mạng 5 giây, không theo redirect, không cho override endpoint ở runtime. Sai challenge → 403; nhà cung cấp/mạng/config lỗi → 503, không cho đăng nhập tiếp. Không log token, mật khẩu hay response thô của Cloudflare.

`auth_challenge_uses` lưu SHA-256 token và hạn 6 phút, khóa duy nhất để chặn hai request sát nhau cùng thành công. Claim được commit độc lập trước nghiệp vụ nên sai mật khẩu cũng làm token đã dùng; FE tạo widget/token mới sau mỗi lần gửi. Dọn dấu token hết hạn mỗi 5 phút. Không lưu token rõ.

CSRF + Origin vẫn bắt buộc. IP rate limit chạy trước Siteverify; giới hạn theo email đăng nhập chạy sau challenge để giảm việc bot khóa tài khoản người khác. Reset thêm bucket email, vẫn trả lỗi chung. Các bucket đang trong bộ nhớ một instance: **trước khi tăng replica**, cần rate limit dùng chung; PostgreSQL chỉ chia sẻ replay protection, không thay thế rate limiter.

Tiêu thụ token xác minh/đặt mật khẩu không thêm CAPTCHA: token ngẫu nhiên 256 bit, single-use/TTL trong DB và IP rate limit đã bảo vệ, tránh chặn người đang mở email. Google/GitHub giữ state/PKCE và rate limit hiện có; không phụ thuộc Turnstile của password forms.

## CSP và kiểm thử

Script chỉ lấy từ `challenges.cloudflare.com/turnstile/v0/api.js`, tải khi form khả dụng. Gắn nonce hiện có; giữ `strict-dynamic`, chỉ mở frame-src cho Cloudflare. Không thêm unsafe-inline cho script, không proxy/copy script. Widget xử lý token hết hạn, lỗi mạng và retry; không lưu token vào localStorage.

Cloudflare có [test keys chính thức](https://developers.cloudflare.com/turnstile/troubleshooting/testing/) cho browser QA. **Chỉ dùng với loopback/test fixture**; runtime từ chối test keys trên HTTPS. Siteverify với test keys có dữ liệu giả, không dùng để chứng minh hostname/action production đã pass; protocol tests dùng HTTP fixture trả rõ các thuộc tính này. Không thêm bypass hostname/action vào code để cho test key qua.

Backend: `TurnstileClientTests` kiểm giao thức HTTP/encoding/hostname/action/TTL/provider lỗi; `AuthChallengeTests` kiểm route guard, DB replay đồng thời và thất bại không tạo user. Các suite identity sẵn có kiểm Argon2, email tokens hết hạn/single-use, CSRF/Origin, session rotation/reset/logout và dữ liệu hai lịch sử migration. Mock nhà cung cấp chỉ ở `src/test`.

## Migration và phối hợp PR

Migration account `V202611120005__auth_challenge_replay.sql` đã vào main. Nhánh tích hợp HTML5/community đổi migration Drive chưa phát hành từ 004 sang `202611130001`, rồi thêm 130002/130003. Xem [MIGRATIONS.md](MIGRATIONS.md); không merge PR #7 cũ sau nhánh tích hợp, không bật outOfOrder hoặc xóa history. DB thử nghiệm đã áp 004 phải được D2 kiểm kê trước.

Rollback tính năng: tắt PASSWORD_AUTH và MAIL_JOBS, redeploy API; OAuth còn hoạt động. Giữ bảng replay và lịch sử Flyway, không drop dữ liệu user. Khi mở lại, email cũ có thể hết TTL, người dùng yêu cầu email mới.

Nguồn: [Siteverify và token replay](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [explicit rendering](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/), [CSP](https://developers.cloudflare.com/turnstile/reference/content-security-policy/).


## Mở tính năng trên server sau khi có keys

1. Trong Cloudflare → Turnstile → Add widget manually: tên `GAVIX`, hostname `gavix.khanhlab.id.vn` (không có https, port hoặc path), **Managed**, **pre-clearance tắt**. Widget riêng giúp không ảnh hưởng ứng dụng khác khi đổi key. Vị trí server ở nhà/VPS không quan trọng; hostname trên trình duyệt mới là giá trị cần allowlist. Local QA dùng test keys chính thức và fixture; nếu kiểm thử với widget thật, dùng widget staging riêng có hostname loopback phù hợp.
2. Site key là công khai; secret key chỉ ở API. Điền các biến trong mẫu auth vào file environment **đang có** của operator theo CD_HOME_SERVER.md. Không chép đè file đang chứa DB/tunnel/image keys; không dán secret vào chat hoặc commit. Không xoay key ứng dụng khác để lấy key GAVIX.
3. SMTP chuẩn STARTTLS: port 587, SMTP_STARTTLS=true, SMTP_STARTTLS_REQUIRED=true, SMTP_SSL=false. SMTP TLS trực tiếp: port 465, SMTP_SSL=true, hai cờ STARTTLS=false. Giữ kiểm tra chứng chỉ/hostname; xác thực domain gửi và MAIL_FROM với nhà cung cấp. Cấu hình đúng cú pháp chưa chứng minh email đã vào hộp thư.
4. Sau khi có keys và SMTP, đặt GAVIX_PASSWORD_AUTH_ENABLED=true, MAIL_JOBS_ENABLED=true; operator cập nhật API theo quy trình deploy đã duyệt. Không cần build FE để đổi site key. Google/GitHub độc lập: cặp biến provider trống thì vẫn hiện chưa khả dụng.
5. Dùng phiên Cloudflare Access hợp lệ nếu site còn riêng tư. GET `/api/v1/auth/config` phải trả JSON `passwordEnabled:true` và site key; nếu nhận HTML trang Access, chưa đến API GAVIX. Không tắt Access để thử cho nhanh.
6. Nghiệm thu với tài khoản thử do chủ dự án kiểm soát: đăng ký → Turnstile → nhận email → bấm xác minh → đăng nhập → logout → đăng nhập lại → gửi reset → đặt mật khẩu mới → phiên cũ bị thu hồi, mật khẩu cũ bị từ chối. Kiểm tra thư rác và trường hợp SMTP/Turnstile lỗi. Turnstile chống bot; nó không xác minh quyền sở hữu email.
7. Nếu lỗi, giữ cờ password/mail tắt, giữ dữ liệu và migration, khôi phục bộ image trước theo runbook. Không mở bypass CAPTCHA hoặc tự đánh dấu email verified.

Kiểm tra cấu hình không dùng secret thật: `python -B scripts/check-auth-compose.py`. Test render Compose bảo đảm các giá trị operator thực sự tới API, không lọt sang web/proxy, và mặc định vẫn tắt. `PasswordAuthReadinessTests` kiểm điều kiện startup HTTPS. `PasswordMailHttpTests` dùng HTTP session thật + PostgreSQL + SMTP loopback (JavaMail transport thật), provider Siteverify HTTP fixture chỉ trong test source; kiểm xác minh/reset single-use, replay CAPTCHA, mật khẩu băm, logout và thu hồi phiên sau reset. Không thay nghiệm thu SMTP/Turnstile live.

Tham khảo [hostname](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/), [Spring mail](https://docs.spring.io/spring-boot/reference/io/email.html) và [SMTP TLS](https://eclipse-ee4j.github.io/angus-mail/docs/api/org.eclipse.angus.mail/org/eclipse/angus/mail/smtp/package-summary.html).
