# GAVIX — Nâng cấp database và lịch sử Flyway

Ngày: 12/11/2026. Owner D2 (`nkhanh23`), D3 review backup/restore; quyết định kỹ thuật trong ADR-009 ở [DECISIONS.md](DECISIONS.md).

## Upgrade Drive beta

`V202611170003__browser_playability_audit.sql` ghi kết quả chơi thử nhóm 60 game và URL player chính thức. Chỉ cập nhật metadata; giữ game ẩn, nội dung chủ web sửa và kiểm tra/target mới hơn; replay không tạo audit trùng. Xem [báo cáo player](CHANGES_AI_GAME_PLAYABILITY_2026-11-17.md). Không tải game vào DB. Rollback giữ metadata/audit.

`V202611160001__ai_game_catalog.sql` thêm metadata game ngoài, nguồn, durable import jobs/items, audit và lịch fetch theo host. Không tạo release/upload hoặc tải binary. Module mặc định tắt; rollback giữ dữ liệu/history. Xem [Game AI setup](AI_GAME_IMPORT_SETUP.md) và [bằng chứng kiểm thử](CHANGES_AI_GAMES_2026-11-16.md). Chỉ đã áp trên DB test riêng trong lượt triển khai, chưa áp DB dev/chung/production.

`V202611150001__game_progression.sql` thêm quyền riêng tư progression/playtime (PRIVATE), danh mục thành tích, phiên HTML5/PC, mã liên kết, tiến độ/giờ chơi theo ngày, sự kiện idempotent và huy hiệu. Không thu thập lịch sử chơi cũ hoặc tự tạo XP. Giữ schema và dữ liệu khi rollback; chặn route ingestion nếu rollback về code không hỗ trợ. Xem [Progression API](PROGRESSION_API.md). Chưa áp migration này lên database dev của chủ dự án vì môi trường local đã được yêu cầu tắt.

`V202611140001__profiles_and_social.sql` thêm settings/media/showcase, bạn bè/block, bình luận/profile moderation và notifications. Backfill chia sẻ chọn lọc, giữ identity/lock_version; kiểm cả hai initializer. Xem [Profile API](PROFILE_API.md) và [change log](CHANGES_PROFILE_2026-11-14.md). Rollback giữ schema nhưng phải maintenance/chặn public-community routes nếu code cũ không hiểu privacy/block/moderation; tránh rollback làm lộ dữ liệu.

`V202611130006__studio_experience.sql` bổ sung presentation cho draft/release, HTML entry đã chọn, chặng job/thời điểm xử lý/ghi chú kiểm duyệt, ảnh giới thiệu riêng tư, sự kiện trạng thái và preview grant hết hạn. Trigger ghi sự kiện cùng transaction; dữ liệu lịch sử được đánh dấu đã đọc, tránh gửi lại hàng loạt thông báo. Không đổi quyền account hoặc trạng thái phát hành hiện có. Rollback code giữ schema/history; xem [Studio experience](CHANGES_STUDIO_EXPERIENCE_2026-11-13.md) cho backup local và bằng chứng test.

`V202611130005__game_drafts.sql` thêm bản nháp riêng tư và nhiều thể loại release. Backfill categories từ category cũ; release categories nullable cho rollback/backend cũ, read mới fallback về category. Composite FK bảo đảm game/owner khớp nhau. Giữ schema khi rollback code; xem [Studio Draft API](STUDIO_DRAFT_API.md). Không áp lên DB chung trước backup/review.

Sau merge `main` ngày 13/11, số `202611130004` thuộc `admin_role_audit` đã có trên main; migration draft chưa commit được chuyển sang `202611130005`, nội dung SQL giữ nguyên. DB local thử nghiệm từng áp dụng draft với số `202611130004` không được chạy trực tiếp bộ migration mới hoặc `repair` checksum. Giữ DB đó làm bản phục hồi; khởi tạo schema mới bằng toàn bộ migration rồi sao chép dữ liệu ứng dụng sang DB local riêng, không mang theo `flyway_schema_history` cũ. Kiểm tra hash dữ liệu, FK và Flyway trước đổi cấu hình local. Không áp quy trình chuyển dữ liệu local này lên môi trường dùng chung.

`V202611130001__drive_game_releases.sql` thêm `games`/`game_releases`, ownership, current version, quota/state/job lease và upload session mã hóa. Nằm ở `db/upgrade`, dùng chung cho cả hai initializer bên dưới. Rollback code giữ tables/history; không drop/repair checksum. Xem [Drive storage](DRIVE_STORAGE.md).

## Một runtime, hai lịch sử khởi tạo được bảo toàn

Backend duy nhất là `apps/backend`, PostgreSQL 18.6 là phiên bản test/Compose. Hai nhánh trước đây đã tạo cùng bảng bằng migration khác nhau. Không sửa checksum, xóa dữ liệu, chạy `repair` hoặc gộp hai chuỗi CREATE TABLE.

| Database hiện có | Profile/location phải dùng |
|---|---|
| DB mới, hoặc DB đã chạy migration `202611120001/202611120002` của nhánh auth | Mặc định: `db/migration` + `db/upgrade`; local thêm profile `local` |
| PostgreSQL đã chạy V1/V2 của UI cũ | Profile `legacy-ui`; local dùng `local,legacy-ui`: `db/legacy-ui` + `db/upgrade` |
| H2 `.local/gavix` cũ | Giữ nguyên file. Không chạy JDBC PostgreSQL/Flyway lên H2; chỉ là dữ liệu dev của phiên bản cũ, không được tự xóa |
| DB có history khác, thiếu history hoặc đã chỉnh tay | Dừng migration, kiểm kê schema và backup với D2; không bật baseline-on-migrate để bỏ qua |

**Giữ profile `legacy-ui` cho database thuộc lịch sử này ở mọi lần khởi động sau**, kể cả khi đã lên version chung. Nếu bỏ profile, Flyway sẽ phát hiện history không khớp; đây là fail-closed có chủ đích. Mọi migration mới sau hợp nhất đặt trong `db/upgrade/` với version lớn hơn `202611120003`, do D2 phân bổ. Không thêm migration mới vào hai thư mục initializer.

## V202611120003 thay đổi gì?

- Thêm trường identity/roles/token/mail cho schema UI cũ; giữ UUID user, handle, profile và mọi OAuth identity.
- Nới display name lên 80, bio 1000; đồng bộ trạng thái account và default timestamp.
- Email/normalized email có thể NULL cho tài khoản OAuth lịch sử. Không bịa email, không gộp hai chủ sở hữu có cùng email. `verified_email` lịch sử được giữ ở identity để kiểm tra khi cần, không tự chuyển thành email đăng nhập.
- Khóa chính OAuth là `(provider,subject)`; giữ UUID/connected_at cũ và created_at. Các identity lịch sử cùng provider được giữ; endpoint link mới khóa user và từ chối thêm identity thứ hai của cùng provider.
- Đăng nhập identity đã biết không phụ thuộc việc provider tiếp tục trả email. Tạo account mới hoặc liên kết mới vẫn cần verified email. User legacy thiếu email chưa dùng được password reset/link cho đến khi có luồng xác minh email phù hợp; không tự nâng cờ verified.
- Thu hồi session trong DB một lần khi migration: principal class và cookie policy đã thay đổi, người dùng cần đăng nhập lại. Không cố deserialize session cũ.

## Trình tự áp dụng trên môi trường có dữ liệu

1. D2 xác nhận database đích và đọc `flyway_schema_history` bằng account được cấp quyền; chọn đúng dòng trong bảng trên. Không chạy test suite lên DB phát triển chung hoặc production.
2. D3 tạo backup bằng công cụ PostgreSQL, restore vào database độc lập, kiểm chứng số user/identity và dữ liệu cần giữ. Backup chứa dữ liệu riêng, không commit vào Git.
3. Chạy đúng profile trên bản restore trước. Flyway tự validate checksum rồi migrate; kiểm tra account/profile/OAuth identity, role mặc định và việc session cũ bị thu hồi.
4. Dừng writer cũ trong cửa sổ chuyển đổi; áp dụng migration trên DB đích bằng quyền được cấp; khởi động duy nhất runtime mới. Không cho hai backend cũ/mới cùng ghi trong lúc chuyển đổi.
5. Kiểm tra health, login/logout, count/invariants; ghi commit, version migration, người thực hiện và kết quả vào change log vận hành.

Rollback DB là restore backup đã thử, phối hợp với phiên bản app tương ứng; không tự động drop cột hoặc xóa history. Chỉ revert Git không hoàn tác database. Không áp migration trên DB production trong lượt hợp nhất source này.

## Kiểm thử có sẵn

`MigrationUpgradeTests` tạo schema thử nghiệm biệt lập trên PostgreSQL thật: nâng từ V1/V2 có user và nhiều OAuth identity, và từ hai migration auth có email. Test validate history, giữ dữ liệu, NULL email và role mặc định; cleanup chỉ schema test do suite tạo. Các test identity/profile/session cũng chạy PostgreSQL bằng Testcontainers.

Biến `TEST_DATABASE_URL` là lựa chọn thay thế Docker. Suite có TRUNCATE nên bắt buộc tên DB kết thúc `_test`; **chỉ dùng DB thử nghiệm riêng**, hậu tố không thay thế việc xác minh database thuộc môi trường nào.

Tham khảo: [Flyway locations](https://documentation.red-gate.com/flyway/reference/configuration/flyway-namespace/flyway-locations-setting). Locations là cách chọn lịch sử, không phải cơ chế bỏ qua validation.


## Nhánh tài khoản / Turnstile (PR #8)

`V202611120005__auth_challenge_replay.sql` đã vào main qua #8. Migration Drive chưa phát hành được đổi sang `V202611130001__drive_game_releases.sql`, không dùng 004 nữa. Sau đó `130002` thêm community/library và `130003` thêm HTML5 readiness. Test nâng từ main 005 và legacy initializer được chạy trong CI. Không bật outOfOrder hoặc sửa history. DB dev đã áp 004 từ PR #7 cần D2 kiểm kê riêng; không chạy tự động nhánh mới lên DB đó.

Chi tiết: [HTML5/community](HTML5_COMMUNITY_SETUP.md), [thay đổi tích hợp](CHANGES_HTML5_COMMUNITY_2026-11-13.md).

## Admin audit — V202611130004

Thêm `admin_role_audit` qua `db/upgrade`, FK actor/target ON DELETE SET NULL và index created_at/id. Không seed hoặc đổi vai trò có sẵn. Rollback image giữ bảng và lịch sử; không chạy down migration. Xem [slice admin](CHANGES_ADMIN_2026-11-13.md).

## Game AI — V202611160001 và V202611160002

001 thêm bảng metadata, source, job/checkpoint, audit và throttle. 002 nhập snapshot 136 game đã quét: 29 được duyệt công khai, 107 giữ nháp. Dữ liệu chỉ là metadata/URL công khai, không account hoặc binary. INSERT ON CONFLICT DO NOTHING giữ nội dung sửa tay và trạng thái ẩn đã có; không tái công khai game khi replay. Rollback bằng flag GAVIX_AI_GAMES_ENABLED=false hoặc image cũ, giữ bảng/audit, không down migration. Worker quét mặc định tắt. Xem [quyết định từng game](AI_GAME_REVIEW_2026-11-16.md).

V202611160003 theo yêu cầu mới bỏ ràng buộc PUBLISHED phải VERIFIED; công khai 136 URL snapshot mà không đổi embed_status/access_status. Giữ HIDDEN và chỉ thêm audit khi DRAFT chuyển PUBLISHED. Giao diện dùng link nguồn cho game chặn iframe/lỗi; không nới CSP.


V202611170001 thêm `ai_games.embed_url`, giữ `play_url` nhận diện nguồn. V202611170002 cập nhật 6 wrapper itch.io và Thoon Run đã kiểm tra; giữ HIDDEN và kết quả kiểm tra mới hơn, không tự đánh dấu VERIFIED. Xem [player fixes](CHANGES_AI_GAME_PLAYERS_2026-11-17.md).
