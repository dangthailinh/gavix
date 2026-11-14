# Studio Draft API và nhiều thể loại — 13/11/2026

Yêu cầu: kiểm tra code mới, triển khai API cho bản nháp/game đã có file, hỗ trợ nhiều thể loại; chỉ thực hiện API theo phạm vi được chủ dự án chốt. Nhánh `codex/studio-draft-api`. Không push/deploy, không sửa UI hoặc bật/bypass Drive/scanner/auth.

| Task | Owner | Dependency | Deliverable / acceptance | Trạng thái |
|---|---|---|---|---|
| STUDIO_API01 | D2 | Identity, games/release hiện có | Tạo/list/get/update draft riêng tư; CSRF, ownership, ETag, idempotency, PostgreSQL; hoạt động khi Drive tắt | Kiểm chứng local; chờ review D1/D3 |
| STUDIO_API02 | D2 | STUDIO_API01, Drive release | 1–5 thể loại, không trùng; release snapshot/filter catalog; backward compatibility category; migration dữ liệu cũ | Kiểm chứng local; chờ review D1/D3 |

## Thay đổi

- Thêm DraftController/DraftService/DraftRepository/DraftDtos, tách trách nhiệm và dùng SQL tham số. Draft dùng cùng gameId của upload API hiện có. PATCH thay toàn bộ metadata bắt buộc, có If-Match để ngăn lost update.
- GameCategories xác minh selection; GameDtos/ReleaseRepository/ReleaseService giữ nhiều thể loại qua upload, retry, public reads và category filter. Client cũ gửi category vẫn được hỗ trợ.
- Thêm migration 130004; không thay migration đã áp dụng. Draft không tham gia current release/public query. Các updates draft không sửa snapshot release.
- OpenAPI canonical + types đã generate. Hướng dẫn request/response, lỗi, upload và rollback ở [STUDIO_DRAFT_API.md](STUDIO_DRAFT_API.md).
- Không thêm credentials, dependency hoặc config flag. Draft giới hạn 50/account, list 20/trang; chưa có delete/archive draft. UI không thuộc phạm vi, thay đổi `apps/web/next-env.d.ts` có trước lượt này được giữ nguyên.

## File thay đổi

- `apps/backend/src/main/java/com/gavix/games/DraftController.java`, `DraftDtos.java`, `DraftRepository.java`, `DraftService.java`: API bản nháp.
- `apps/backend/src/main/java/com/gavix/games/GameCategories.java`, `GameDtos.java`, `ReleaseRepository.java`, `ReleaseService.java`: validation, lưu/read/filter nhiều thể loại và compatibility.
- `apps/backend/src/main/resources/db/upgrade/V202611130005__game_drafts.sql`: schema/index/backfill.
- `apps/backend/src/test/java/com/gavix/games/DraftIntegrationTests.java`, `GameReleaseIntegrationTests.java`, `apps/backend/src/test/java/com/gavix/MigrationUpgradeTests.java`: kiểm thử API, publication snapshot và upgrade.
- `packages/api-contract/openapi.yaml`, `generated.ts`: contract 0.5 và types.
- `docs/STUDIO_DRAFT_API.md`, `CHANGES_STUDIO_API_2026-11-13.md`, `API.md`, `MIGRATIONS.md`, `TASKS.md`: cách dùng, kiểm chứng và bàn giao.

## Kiểm chứng

- Full backend `mvnw verify`: **111 tests, 0 failures/errors/skipped**, build JAR thành công, Java 21.0.11 và PostgreSQL 18.6 Testcontainers riêng. Gồm 7 DraftIntegrationTests và 14 GameReleaseIntegrationTests.
- Sau đó bổ sung kiểm thử upgrade từ DB đã có published release ở 130003: `mvnw -Dtest=MigrationUpgradeTests verify` **3/3 pass**, xác minh backfill category, metadata và current release không mất. Build thành công; suite này gồm 2 test migration đã có và 1 test mới.
- Canonical OpenAPI validation/generated drift: pass. Swagger JavaScript suite: 6/6 pass. TypeScript typecheck của client FE hiện tại: pass; không sửa UI.
- Công cụ pnpm shim không tìm được Node 24.18.0 đã pin. Chạy trực tiếp Node **24.22.1** có sẵn cho `scripts/contracts.mjs`, Swagger tests và TypeScript; không sửa version pin hoặc cài dependency.
- Các test Drive/ClamAV dùng fixtures hiện có. Không phải live OAuth/Drive/antivirus certification hoặc test file thật của người dùng. Chưa gọi upload production, chưa migrate DB chung, chưa chạy GitHub Actions trên thay đổi chưa push.

## Tiếp tục

D1/D2 review contract, D3 review migration và kiểm thử. Sau khi scope UI được giao riêng, nối Studio với draft/categories; cấu hình Drive/scanner/HTML5 theo môi trường rồi nghiệm thu bằng game thật. Không mở publish khi các gate chưa đạt.
