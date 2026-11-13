# AU10 — Sửa Google trùng email và kiểm thử OAuth hai chiều

Owner D2, ngày 13/11/2026. Nhánh `codex/google-email-auto-link`, base main `2077425`. Chủ dự án yêu cầu sửa Google login sau khi đã dùng GitHub/email cùng địa chỉ và kiểm tra cả Google/GitHub.

## Thay đổi

- Trước: auto-link chỉ cho GitHub; Google identity mới trùng email luôn bị từ chối. Sau: Google Gmail/Workspace có email đã xác minh từ ID token được liên kết với user ACTIVE đã xác minh cùng email.
- Dùng email/subject trong ID token Google đã xác thực; không dùng email UserInfo ghi đè. Địa chỉ Google bên ngoài Gmail/Workspace vẫn cần explicit link vì `email_verified` có thể là xác minh lịch sử, không chứng minh quyền sở hữu hiện tại.
- Giữ UUID, profile, password, locale, roles; nhận diện identity đã biết bằng immutable subject. Giữ các kiểm tra inactive/unverified/conflicting ownership và row lock cho callback đồng thời.
- Mở rộng suite chung cho hai provider và HTTP fixture cho đăng nhập/đăng xuất/đổi provider, hủy/sai state rồi đăng nhập lại. Không thay FE hoặc bật mock trong ứng dụng.

## Config và rollback

Không thay env/credentials/OpenAPI/dependency/schema; không cần migration. Rollback bằng backend trước, không xóa liên kết đã tạo. Xem [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md) và bổ sung AU10 trong [DECISIONS.md](DECISIONS.md).

## Kiểm chứng

- `mvnw.cmd --batch-mode --no-transfer-progress verify`: 126 tests, 0 failures/errors/skipped; build jar pass trên Java 21 và PostgreSQL 18.6 Testcontainers.
- `mvnw.cmd -B --no-transfer-progress -Dtest=OAuthRoundTripTests test`: 21 tests pass sau khi bổ sung assert đăng nhập lại sau hủy/sai state cho cả hai provider.
- `git diff --check`: pass. Không đụng thay đổi Studio đang có trong workspace chính; làm trong worktree riêng.
- CI PR và workflow main được theo dõi theo SHA, ghi URL/kết quả trong PR/bàn giao.
- HTTP provider fixture không phải login Google/GitHub thật. Phạm vi theo dõi được chủ dự án xác nhận là các workflow GitHub đến khi pass; không tuyên bố đã nghiệm thu production từ kết quả fixture.
