# Profile API — 14/11/2026

Branch `codex/profile-api`, base `b79658c`. Owner API D2, UI D1; D1/D2 review OpenAPI, D3 review migration/proxy. Hướng dẫn: [PROFILE_API.md](PROFILE_API.md). Phần bên dưới ghi nhận mốc API đầu tiên; lượt tích hợp UI tiếp theo cùng ngày có bằng chứng cập nhật ở [PROFILE_UI.md](PROFILE_UI.md). Không push/merge/deploy production.

## Thay đổi

- Public profile UUID/handle, privacy/settings/showcase, avatar/banner; mặc định chia sẻ chọn lọc cho account cũ/mới. `/me`, settings và media cùng ETag chống lost update.
- Friendship/request hai chiều, block, profile comments/report/moderation/audit, notifications bền vững. Khóa user theo thứ tự PostgreSQL UUID để serialize invite/accept/follow/comment với block; unique constraints/idempotency chống lặp.
- Public projection dùng chung cho creator/game/community; không lộ bio riêng tư hoặc danh tính bị moderation. Giữ game/review vốn public. Từ chối nhiều Origin header.
- Bộ chuẩn hóa PNG/JPEG chung với Studio; bounded upload, tối đa hai slot/account. Nginx local/server bổ sung route 2 MiB; moderator có đường đọc ảnh báo cáo riêng.
- OpenAPI 0.7.0 + generated types; giữ nguyên semantic của 63 path và mọi component cũ. Progression chỉ capability false/null, chưa thu thập thành tích/giờ chơi.

## Migration/config/rollback

`V202611140001__profiles_and_social.sql` ở `db/upgrade`: settings/media/showcase, requests/friendships/blocks, comments/reports/audit/notifications và index. Backfill PUBLIC cho profile, PRIVATE cho section cá nhân, FRIENDS_ONLY cho comments. Giữ UUID/email/profile text/roles/sessions/lock_version cũ. Account mới dùng cùng default khi chưa có row settings.

Không thêm credential hoặc bật OAuth/password. R2 chưa cần; ảnh lưu PostgreSQL như Studio. Backup DB trước upgrade; kiểm cả initializer auth và legacy-ui. Rollback code giữ schema/history, không drop/repair. **Backend cũ không hiểu privacy/block/moderation mới:** phải maintenance/chặn public-community routes ở proxy trước rollback, không để code cũ phục vụ dữ liệu mới và bỏ qua chính sách riêng tư.

## Kiểm chứng

- Backend `mvnw.cmd -B -ntp -f apps/backend/pom.xml verify` trên Java 21.0.11: **181/181 test pass, BUILD SUCCESS**, không skip. Trong đó có 16 profile integration tests, 2 HTTP tests qua hai cấu hình Nginx, 5 migration tests (gồm nâng từ auth/legacy-ui). Log local: `.local/profile-verify-final.log`; Surefire: `apps/backend/target/surefire-reports`.
- Ma trận privacy/ownership/moderation, CSRF/Origin, stale ETag, principal hết hạn/auth version cũ, suspended/unverified, cursor tied rows, invite/block race và media rotation/limits đều có kiểm thử. Nginx thực nhận ảnh PNG >1 MiB, từ chối >2 MiB, kiểm cookie/CSRF/logout; chỉ thay upstream test, resolver và giới hạn tài nguyên container, giữ nguyên routing/body limit/header của hai cấu hình.
- Frontend lint/typecheck, **29/29 Vitest**, **6/6 Swagger JavaScript tests**, production build đều pass trên Node **24.18.0** / pnpm **11.25.0**. Không thay UI nên không chạy browser UI.
- `pnpm contracts:check`: OpenAPI hợp lệ, generated types khớp. So sánh YAML theo cấu trúc xác nhận toàn bộ **63 path và các component cũ không đổi**; thêm **29 path / 34 operation**. `git diff --check` pass.
- `python -B scripts/check-auth-compose.py` pass. Python script suite: **9 pass, 6 skip**; 6 test integration cấp admin độc lập yêu cầu `GAVIX_ADMIN_INTEGRATION=1`, không được bật trong lượt API profile này.
- Lượt verify trước có một lỗi Swagger do file contract nguồn được cập nhật giữa lúc suite chạy. Lượt cuối chạy trên snapshot đã chốt và đạt toàn bộ; không bỏ qua test.

Fixtures/principal chỉ ở test source; HTTP test dùng password/session thật với Turnstile test double, không đại diện live OAuth/SMTP/Turnstile. Testcontainers PostgreSQL 18.6 và Nginx độc lập, không chạy vào DB dev/chung.

Máy ban đầu thiếu Node 24.18.0 trong NVM; binary đúng phiên bản đặt ở `.local/toolchains/node-v24.18.0`, SHA-256 kiểm theo SHASUMS256 chính thức. Không đổi file version/lockfile hoặc toolchain global. Chạy pnpm 11.25.0 qua Node này/Corepack; Java 21.0.11. Giữ thay đổi `apps/web/next-env.d.ts` có trước task.

Các script frontend gọi trực tiếp `pnpm --filter @gavix/web lint|typecheck|test|build` qua Corepack với Node trên để tránh shim NVM cũ. Maven dùng `MAVEN_OPTS=-Xmx384m`, `-DargLine=-Xmx768m`; chạy suite/build nặng tuần tự theo RAM local.

## File thay đổi

| File/nhóm | Nội dung |
|---|---|
| `apps/backend/src/main/java/com/gavix/profiles/*.java` (15 file mới) | DTO, cursor, repository/query, policy/projection, controller, settings/media, social/comment/moderation/notifications |
| `apps/backend/src/main/java/com/gavix/shared/RasterImages.java` | Chuẩn hóa PNG/JPEG có giới hạn |
| `apps/backend/src/main/java/com/gavix/community/{CommunityController,CommunityService,CommunityRepository}.java` | Áp public projection và block vào đường đọc/ghi cộng đồng cũ |
| `apps/backend/src/main/java/com/gavix/games/{PublicGames,StudioMedia}.java` | Creator projection và dùng chung bộ giải mã ảnh |
| `apps/backend/src/main/java/com/gavix/identity/api/ApiProblems.java` | Lỗi binding/content-type có mã ổn định |
| `apps/backend/src/main/java/com/gavix/identity/application/ProfileService.java` | `/me` dùng cùng version/moderation guard |
| `apps/backend/src/main/java/com/gavix/identity/infrastructure/{SecurityConfig,RequestPolicyFilter}.java` | Route permissions, từ chối Origin nhiều giá trị |
| `apps/backend/src/main/resources/db/upgrade/V202611140001__profiles_and_social.sql` | Migration thêm schema/default/index |
| `apps/backend/src/test/java/com/gavix/profiles/{ProfileIntegrationTests,ProfileProxyHttpTests}.java` | Integration/security/race và HTTP qua Nginx |
| `apps/backend/src/test/java/com/gavix/MigrationUpgradeTests.java` | Bảo toàn account khi nâng hai lịch sử |
| `packages/api-contract/{openapi.yaml,generated.ts}` | Contract canonical và type sinh tự động |
| `infra/proxy/{nginx.conf,server.conf}` | Upload profile 2 MiB đúng route |
| `docs/{PROFILE_API,CHANGES_PROFILE_2026-11-14,ACCOUNT_SETUP,MIGRATIONS,TASKS}.md` | Hướng dẫn API, nghiệm thu, migration/rollback, ownership |

`apps/web/next-env.d.ts` là thay đổi của chủ dự án từ trước, không thuộc implementation này; SHA-256 trước/sau giữ nguyên `0F70629890B72A0A82E91972CC032C04B658B26C265373CB711CF576BFBF8FCC`. Không xóa file, không commit fixture/local config/toolchain/build artifact.

## Còn lại

- D1/D2 peer review và CI trên PR khi chủ dự án yêu cầu push/PR; chưa deploy.
- UI profile đã được bổ sung theo yêu cầu tiếp theo; nghiệp vụ thành tích/XP/huy hiệu/giờ chơi vẫn hoãn.
- Shared limiter cần trước scale nhiều backend replica.

## Bổ sung: tích hợp UI và migration local

- Profile UUID/handle, editor thông tin/ảnh/privacy/showcase, bạn bè/lời mời/block, thông báo và queue moderation được nối API thật. Header/account/creator/comment dẫn vào luồng mới; responsive vi/en, cursor, trạng thái khóa/lỗi, preview ảnh và bảo vệ draft khi stale ETag.
- API bổ sung `PublicProfile.viewer` để UI lấy đúng quan hệ và quyền thao tác; cập nhật canonical OpenAPI/generated TS. Safe return path nhận các route profile hợp lệ, không thay chính sách xác thực.
- Nghiệm thu cuối: backend **183/183**, frontend **33/33**, Swagger **6/6**; lint/typecheck/contracts/production build pass. Browser **10/10** luồng với session và PostgreSQL test thật, 8 screenshot desktop/mobile, không page error/overflow. AGY bị tool review chặn trước khi chạy; sử dụng Direct Python Playwright.
- Sao lưu DB local rồi nâng Flyway `202611140001`, recreate riêng API local. 20 bảng dữ liệu cũ giữ nguyên hash/count; chỉ history đổi, settings backfill 3/3 tài khoản. Kiểm tra thêm UI → API local bằng Chrome desktop/mobile thành công.
- Danh sách file, hướng dẫn tái chạy và giới hạn nghiệm thu: [PROFILE_UI.md](PROFILE_UI.md). Không dùng account/cookie cá nhân để kiểm thử, không bật login bypass hay đưa fixture vào DB local.
