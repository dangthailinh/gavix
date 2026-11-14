# Hợp nhất main với Studio local — 13/11/2026

## Kết quả

Theo yêu cầu kéo cả FE/BE từ main và giữ code hiện tại, đã fetch `origin/main` rồi fast-forward nhánh `codex/studio-draft-api` từ `2077425` tới `5661bcabf9d2641fefcb9577bce602033f829bb2`. Kiểm tra `git ls-remote` cuối lượt xác nhận main vẫn ở SHA này. Không push, không tạo commit mới hoặc triển khai production. Các thay đổi Studio vẫn nằm trong working tree để review.

Năm commit main được tích hợp: Google verified email linking (#14), demo/preview/theme (#15), authorization/admin grants (#16), catalog filters/artwork (#17), admin account roles/audit/session revocation (#18).

## Xử lý hợp nhất

- `packages/api-contract/openapi.yaml`: giải quyết xung đột bằng cách giữ cả schema/routes admin và draft. Sinh lại `generated.ts` từ contract chuẩn, không sửa type sinh tự động bằng tay.
- `OAuthFlow.java`, `OAuthRoundTripTests.java`: giữ logic verified Google email của main cùng sửa redirect tương đối và ba ca HTTP regression local.
- Migration admin đã có trên main giữ nguyên `V202611130004__admin_role_audit.sql`. Migration draft local chưa commit chuyển từ `004` sang `V202611130005__game_drafts.sql`, nội dung SQL không đổi. `MigrationUpgradeTests` xác minh nâng cấp từ admin 004 sang draft 005 và giữ category/current release.
- `apps/web/src/app/drive.css`: giữ layout/chọn nhiều thể loại của Studio, chuyển màu mới thêm sang token theme đen trắng từ main.
- Tài liệu API, migration, draft và nghiệm thu local giữ nội dung cả hai phía; cập nhật tên migration và database đang dùng.
- Giữ nguyên các sửa Drive CORS, xử lý ZIP HTML tên khác, draft API/UI, nhiều thể loại và cấu hình local trước đó.

## Bảo toàn dữ liệu local

Snapshot Git trước merge vẫn còn: stash `9be01eefea5f26736c9693d8bae69eb97de3916d` (`codex pre-main merge 2026-11-13 preserve Studio local changes`). Đã áp dụng lại snapshot; không pop/drop. Kiểm kê 53 file trước merge: không thiếu file nào; 42 file giữ nguyên nội dung sau chuẩn hóa newline, 11 file được ghép hoặc điều chỉnh có chủ đích. Bằng chứng `test-results/merge-main-20261113/preservation.json`.

DB local trước đây đã ghi draft ở version 004 nên không được chạy trực tiếp với admin 004 mới. Đã giữ nguyên DB `gavix_studio_local_20261113`; tạo `gavix_studio_merge_20261113`, để Flyway khởi tạo/validate chín migrations chuẩn, rồi restore dữ liệu ứng dụng từ snapshot khi API tạm dừng. Không sửa/repair lịch sử Flyway cũ hoặc cấp thêm quyền cho account ứng dụng.

Đối chiếu số dòng và fingerprint toàn bộ 16 bảng ứng dụng đều khớp; không còn trigger tắt hoặc constraint chưa validated. Admin audit mới rỗng. Khóa ngoại vòng games/releases được restore trong một transaction với cơ chế `pg_restore --disable-triggers`, bật lại trước commit. Bằng chứng `database-transfer.json` và migrate/restore/validate logs trong cùng thư mục test-results.

Backup đầy đủ DB, application data, JAR cũ và cấu hình runtime cũ nằm ở `.local/merge-main-20261113/`, được ignore. Cập nhật `.local/studio-run/local.env`/`runtime.json` sang DB mới; rebuild và chạy lại API local. Không đụng database/secret production, không đưa backup vào Git.

## Kiểm chứng thực tế

- Backend `mvnw clean verify`: **155 tests**, 0 failures/errors/skipped; dùng PostgreSQL Testcontainers riêng. Clean loại bỏ resource migration 004 draft cũ trong target.
- Frontend: **23 tests / 8 files**, lint, typecheck, production build đạt. Contract validate/generated drift đạt. Node local 24.22.1 thay phiên bản pin 24.18.0 chưa có trên máy; không đổi pin repo. Gọi pnpm 11.25.0 trực tiếp bằng Node hiện có để tránh wrapper nvm thiếu runtime.
- Python scripts: **15 tests**, không skipped, gồm disposable PostgreSQL admin grant checks; Swagger JS **6 tests** đạt.
- Direct Python Playwright: **6 cases** home/demo/Studio trên desktop 1440×900 và mobile 390×844; không page errors/tràn ngang, theme mới đúng; chọn đồng thời puzzle + casual được giữ. Không đăng nhập, dùng cookie riêng, upload hoặc gửi mutation. Ảnh và `browser-results.json` trong `test-results/merge-main-20261113/`. Lượt đầu homepage trùng lúc API khởi động còn báo unavailable; sau API healthy đã kiểm tra lại API 200 và UI empty-state đúng.
- API local healthy, doctor 9/9. OpenAPI phục vụ có cả admin và draft; guest gọi hai API được 401. Catalog 200/rỗng vì chưa có game được duyệt.
- Bản Rubik hiện có giữ `AWAITING_REVIEW`, `html_ready=true`; ba release lỗi trước đó vẫn giữ nguyên trạng thái. Không upload/publish/duyệt lại.
- `git diff --check` đạt, không còn unmerged paths. Không thay dependency manifests/lockfile ngoài những thay đổi đã có trên main.

## Phạm vi còn lại

Merge và kiểm tra local hoàn tất. Chưa chạy lại Google login tương tác hoặc upload bằng tài khoản thật trong lượt merge; bằng chứng trước merge vẫn được giữ và các regression tests đã chạy. Nghiệm thu moderator/play/withdraw live, game asset restore và production readiness là công việc riêng chưa hoàn tất. Không suy kiểm chứng chuyển DB local thành nghiệm thu toàn bộ backup/restore production.
