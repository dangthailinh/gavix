# AU09 — GitHub tự liên kết tài khoản có cùng email

Ngày 13/11/2026. Owner D2; yêu cầu chủ dự án: tự liên kết khi đăng nhập GitHub trùng email, sau kiểm thử merge main và theo dõi CI/CD. Nhánh `codex/github-email-auto-link`, bắt đầu từ main `d6f3b20`.

## Hành vi

- Trước: GitHub subject mới có email đã tồn tại luôn nhận `OAUTH_ACCOUNT_LINK_REQUIRED`, luồng browser hiển thị `oauth_failed`.
- Sau: GitHub primary + verified email trùng tài khoản GAVIX ACTIVE đã xác minh sẽ thêm GitHub vào tài khoản đó và đăng nhập cùng UUID. Giữ hồ sơ, mật khẩu, quyền, locale và dữ liệu.
- Không tự xác minh local account, không liên kết tài khoản inactive, không đổi chủ identity, không ghi đè một GitHub subject khác. Google vẫn dùng chính sách explicit link khi trùng email.
- Lock user và recheck identity trong transaction; callback đồng thời cùng GitHub identity hội tụ về một user/link, kể cả khi user vừa được tạo. Hai GitHub subject khác nhau không thể cùng được thêm vào một user.

## Phạm vi và triển khai

Chỉ backend, tests và docs; không sửa FE, schema OpenAPI hoặc generated client. Không thêm env/dependency/migration. Không sửa credentials. Rollback backend không xóa identity đã liên kết; xem ADR-010 trong [DECISIONS.md](DECISIONS.md).

## Bằng chứng kiểm tra

- `mvnw.cmd -B -Dtest=GithubEmailLinkTests,BackendApplicationTests,OAuthRoundTripTests test`: 40 tests, 0 failures/errors/skipped, pass trên Java 21 và PostgreSQL 18.6 Testcontainers biệt lập.
- Bao gồm HTTP provider fixture (token exchange/PKCE/email), session cùng account, logout, đăng nhập lại; không phải live GitHub login.
- `mvnw.cmd --batch-mode --no-transfer-progress verify`: 101 tests, 0 failures/errors/skipped, BUILD SUCCESS; jar được đóng gói thành công. Lần chạy trước gián đoạn do JVM/Docker local dừng; kết quả này là lần chạy lại đầy đủ sau khi Docker hoạt động.
- `git diff --check`: pass. CI và workflow xuất bản main được theo dõi theo SHA; URL/kết quả đính kèm PR và báo cáo bàn giao sau khi chạy.

Production OAuth thật cần kiểm tra sau khi bản mới được triển khai; kết quả fixture không được báo thành live login pass.
