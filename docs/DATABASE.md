# GAVIX — Thiết kế dữ liệu PostgreSQL

**Schema hiện thực bổ sung:** upgrade `V202611130001__drive_game_releases.sql` tạo `games` và `game_releases` cho [Drive beta](DRIVE_STORAGE.md). Đây là snapshot metadata/version + current release, owner/quota/idempotency, session upload mã hóa, review/state/job lease. Khác bảng `game_versions` của baseline bên dưới; không tạo lại các bảng baseline trước khi có migration được review. Migration 202611130002 thêm game_library/game_reviews/game_comments/developer_follows/community_reports; 130003 thêm HTML5 platform/html_ready/html_bytes. R2 chưa triển khai.

Identity đã có PostgreSQL migrations và integration tests trong `apps/backend`. Hai initializer lịch sử được giữ nguyên checksum; migration chung ở `db/upgrade` hợp nhất schema. Đọc [MIGRATIONS.md](MIGRATIONS.md) trước khi chạy DB cũ. Email legacy có thể NULL; profile 80/1000; game tables dưới đây vẫn là thiết kế. D2 owner schema, D3 owner backup/restore, D1 review DTO.

## 1. Quy ước

- ID nghiệp vụ UUID sinh ở server; DB name `snake_case`, JSON API `camelCase`. `created_at`, `updated_at` là `timestamptz`, lưu UTC; tiền chưa xuất hiện trong MVP.
- Kích thước file `bigint` theo byte; API định nghĩa max để không vượt safe integer của JavaScript. Rating `smallint` 1–5; counter `bigint` không âm.
- Enum lưu `varchar` + CHECK để migration dễ; các giá trị phải trùng contract. Mọi FK có index theo truy vấn và delete policy rõ.
- Optimistic locking `lock_version bigint` trên aggregate mutable; mutation dùng If-Match. Không dùng timestamp từ browser làm thứ tự tin cậy.
- JSONB chỉ cho snapshot immutable có schema version, manifest summary và job payload đã validate; không thay thế bảng quan hệ để né FK.
- Không soft-delete mọi bảng theo thói quen. Game/release dùng trạng thái; comment/review có moderation status; bảng nối library/follow xóa thật.

## 2. ERD rút gọn

```mermaid
erDiagram
  USERS ||--o{ GAMES : owns
  USERS ||--o{ USER_ROLES : has
  USERS ||--o{ AUTH_TOKENS : verifies
  GAMES ||--o{ GAME_TRANSLATIONS : has
  GAMES ||--o{ GAME_VERSIONS : contains
  GAMES ||--o{ GAME_RELEASES : publishes
  GAME_VERSIONS ||--o{ GAME_RELEASES : reused_by
  GAME_VERSIONS ||--o{ UPLOAD_SESSIONS : receives
  GAME_VERSIONS ||--o{ SCAN_RESULTS : scanned
  GAME_RELEASES ||--o{ RELEASE_MEDIA : snapshots
  MEDIA_ASSETS ||--o{ RELEASE_MEDIA : referenced
  GAME_RELEASES ||--|| DISTRIBUTION_RECORDS : controls
  USERS ||--o{ REVIEWS : writes
  GAMES ||--o{ REVIEWS : receives
  USERS ||--o{ COMMENTS : writes
  GAMES ||--o{ COMMENTS : receives
  USERS ||--o{ LIBRARY_ENTRIES : saves
  GAMES ||--o{ LIBRARY_ENTRIES : saved
  USERS ||--o{ FOLLOWS : follows
  GAMES ||--o{ GAME_TAGS : classified
  TAGS ||--o{ GAME_TAGS : labels
  REPORTS ||--o{ MODERATION_DECISIONS : resolved_by
```

ERD không thể hiện mọi bảng operational; data dictionary dưới đây là đầy đủ cho phạm vi đã đề xuất.

## 3. Identity

| Bảng | Trường chính và kiểu | Ràng buộc/index |
|---|---|---|
| `users` | id UUID PK; email varchar(254); email_normalized varchar(254); password_hash text; handle varchar(32); display_name varchar(80); bio varchar(1000); preferred_locale varchar(2); status varchar; email_verified_at timestamptz?; created_at/updated_at; lock_version | UNIQUE email_normalized, UNIQUE lower(handle); locale vi/en; status ACTIVE/SUSPENDED/DELETION_PENDING/ANONYMIZED; handle `[a-z0-9_]{3,32}` |
| `user_roles` | user_id FK users; role varchar | PK(user_id, role); USER/CREATOR/MODERATOR/ADMIN; role cấp qua admin, không nhận từ registration |
| `auth_tokens` | id UUID PK; user_id FK; purpose VERIFY_EMAIL/RESET_PASSWORD; token_hash char(64); expires_at; used_at?; created_at | UNIQUE token_hash; index expires_at; hash token ngẫu nhiên ≥256 bit, không lưu raw token |
| `spring_session`, `spring_session_attributes` | Theo schema PostgreSQL chính thức của phiên bản Spring Session được pin | Migration quản lý schema; principal/expiry index; cleanup hết hạn, không tự sáng tác schema không tương thích |

Đăng ký normalize email bằng quy tắc cố định, không tự strip dấu chấm hoặc plus-address. Email không public. Xóa tài khoản thu hồi session/token, gỡ thông tin profile, xử lý ownership game theo retention policy; không cascade xóa audit.

Bổ sung identity theo yêu cầu Google/GitHub: `users.password_hash` nullable cho OAuth-only; `auth_version bigint` vô hiệu phiên cũ sau reset. `oauth_identities(provider, subject, user_id)` có PK(provider, subject), FK user với ON DELETE CASCADE. Sau hợp nhất, dữ liệu legacy có thể có nhiều identity cùng provider trên một user; link mới khóa user và chỉ cho một identity/provider theo [MIGRATIONS.md](MIGRATIONS.md), không còn UNIQUE(user_id, provider) ở database. Không tự liên kết bằng email. `auth_mail_jobs` lưu user/purpose/locale/attempts/available_at, không raw token; worker sinh token tạm, chỉ lưu hash trong `auth_tokens`, retry tối đa 8 lần. Schema Spring Session được sao chép nguyên bản từ thư viện 4.1.1. Xem [hướng dẫn vận hành auth](ACCOUNT_SETUP.md) để biết giới hạn và cấu hình hiện thực.

## 4. Catalog và release

| Bảng | Trường chính và kiểu | Ràng buộc/index |
|---|---|---|
| `games` | id UUID PK; owner_id FK users; slug varchar(80); default_locale vi/en; status DRAFT/PUBLISHED/SUSPENDED/ARCHIVED; current_release_id UUID?; ai_disclosure enum; supported_inputs text[]; game_languages text[]; created_at/updated_at; lock_version | UNIQUE slug; index(owner_id, updated_at DESC, id); public read không dùng draft metadata; cover lấy từ game_media |
| `game_translations` | game_id FK; locale vi/en; title varchar(120); summary varchar(280); description_md text ≤20.000 ký tự | PK(game_id, locale); default_locale bắt buộc có bản dịch; Markdown không raw HTML |
| `tags` | id UUID PK; slug varchar(40); kind GENRE/TAG; label_vi/label_en varchar(60) | UNIQUE slug; taxonomy do admin quản lý, creator chọn tối đa 10 |
| `game_tags` | game_id FK; tag_id FK | PK(game_id, tag_id); index(tag_id, game_id) |
| `featured_games` | position smallint PK; game_id UNIQUE FK games; selected_by FK users; selected_at timestamptz | CHECK position 1..12; reorder bằng transaction; public query vẫn lọc current published release |
| `game_media` | game_id FK; asset_id FK media_assets; role COVER/SCREENSHOT; position smallint | PK(game_id, asset_id); tối đa 1 cover + 6 screenshots; chỉ asset READY của owner |
| `game_versions` | id UUID PK; game_id FK; label varchar(40); artifact_type HTML5_ZIP; changelog text ≤4.000; processing_state; source_key text?; source_sha256 char(64)?; source_bytes bigint?; expanded_bytes bigint?; file_count int?; entrypoint text; artifact_prefix text?; manifest_key text?; manifest_sha256 char(64)?; failure_code varchar?; created_at/updated_at | UNIQUE(game_id, label); UNIQUE(game_id, id); READY bắt buộc đủ hashes/prefix; source/artifact path do server tạo |
| `game_releases` | id UUID PK; game_id FK; version_id FK; state; metadata_snapshot jsonb; snapshot_schema_version int; snapshot_sha256 char(64); submitted_at?; approved_at?; published_at?; created_at; lock_version | FK(game_id, version_id) → game_versions(game_id, id); UNIQUE(game_id, id); state theo ARCHITECTURE; snapshot immutable ngay khi tạo |
| `release_media` | release_id FK; asset_id FK; role; position | FK giữ media đang được release tham chiếu không bị GC; PK(release_id, asset_id) |
| `distribution_records` | release_id PK/FK; desired_enabled bool; observed_state DISABLED/ENABLING/ENABLED/DISABLING/ERROR; generation bigint; applied_generation bigint; control_etag text?; last_error_code?; requested_at; applied_at?; updated_at | generation tăng đơn điệu, applied_generation ≤ generation; index pending theo updated_at |
| `preview_grants` | id UUID PK; token_hash char(64); release_id FK; issued_to FK users; expires_at; revoked_at?; created_at | UNIQUE token_hash; max 3 grant còn hiệu lực/user; index(expires_at); không lưu URL/token raw |

`games.current_release_id` dùng composite FK `(id,current_release_id)` → `game_releases(game_id,id)` để không trỏ release của game khác. Tạo FK sau hai bảng để xử lý vòng tham chiếu. Mọi publish dùng transaction khóa game; current pointer là nguồn chân lý cho catalog. Nếu trạng thái PUBLISHED không còn current release thì phải reconcile; không public draft fallback.

Snapshot release có các trường whitelist: `translations {vi?,en?}`, `defaultLocale`, `tagIds`, `aiDisclosure`, `supportedInputs`, `gameLanguages`, `coverAssetId`, `screenshotAssetIds`. ID ảnh/tags đồng thời được kiểm tra tồn tại và `release_media` giữ FK ảnh. Rating/profile owner không nằm trong snapshot, vì là dữ liệu độc lập có thay đổi.

MVP không lưu từng file artifact thành một row. Manifest JSON immutable trong R2 chứa canonical path, MIME, bytes, SHA-256 và tổng số file; version giữ hash manifest để kiểm chứng. Gateway map prefix chỉ tới output đã validate; không nhận object key tùy ý từ client.

## 5. Upload, media, quota và processing

| Bảng | Trường chính và kiểu | Ràng buộc/index |
|---|---|---|
| `media_assets` | id UUID PK; owner_id FK; state AWAITING_UPLOAD/PROCESSING/READY/REJECTED/FAILED; kind COVER/SCREENSHOT; source_key?; source_bytes?; processed_key?; processed_bytes?; width/height int?; sha256?; created_at/updated_at | Chỉ JPG/PNG/WebP đầu vào; output raster; READY bắt buộc dimensions/key/hash |
| `upload_sessions` | id UUID PK; owner_id FK; version_id FK?; media_asset_id FK?; object_key text; declared_bytes bigint; observed_bytes bigint?; declared_content_type; object_etag?; state; expires_at; completed_at?; created_at | CHECK đúng một trong version_id/media_asset_id; UNIQUE object_key; partial unique một session ISSUED/RECEIVED cho cùng target |
| `storage_quotas` | owner_id PK/FK; limit_bytes bigint; used_bytes bigint; reserved_bytes bigint; max_games int; lock_version | Số không âm; khi reserve phải kiểm tra used + reserved + request ≤ limit bằng transaction/row lock |
| `quota_reservations` | id UUID PK; owner_id FK; upload_id UNIQUE FK; reserved_bytes; state RESERVED/SETTLED/RELEASED; expires_at; actual_bytes? | Một lần settle/release; retry không cộng trừ hai lần |
| `upload_daily_usage` | owner_id FK; day_utc date; issued_count int; declared_bytes bigint; observed_bytes bigint | PK(owner_id, day_utc); count attempt kể cả bị reject; đối chiếu timezone UI |
| `scan_results` | id UUID PK; version_id FK?; media_asset_id FK?; scanner_version; definitions_version; definitions_updated_at; policy_version; verdict CLEAN/MALICIOUS/INVALID/ERROR; reason_code; source_sha256; report_key?; started_at/completed_at | CHECK đúng một target; index(target, completed_at DESC); verdict CLEAN không đồng nghĩa moderation approve |

Reservation cho ZIP = declared source bytes + tối đa 500 MiB output + overhead cấu hình; giới hạn mặc định creator 2 GiB tổng retained bytes, tối đa 5 game, 2 upload đang mở, 10 ZIP/ngày và 1 GiB source/ngày. Metadata/image có quota riêng về số lượt, vẫn tính bytes lưu trữ. Các số này là đề xuất beta, không phải capability ngầm của R2.

Khi finalize, owner và target phải khớp; HEAD sai byte limit → REJECTED; valid HEAD → RECEIVED/QUEUED và enqueue trong transaction. Job thành công → version READY, upload ACCEPTED, settle quota theo bytes thực lưu. Không release reservation của object chưa xóa thành công; GC có thể settle từ reservation thành used tạm để không mở lại quota sai.

Sau complete bị timeout, retry cùng idempotency key trả cùng trạng thái. Nếu R2 object tồn tại nhưng DB chưa chuyển state, reconcile chỉ enqueue sau kiểm tra upload còn hợp lệ; object không tự được phát hành. Chỉ retry lỗi hạ tầng; game có malware phải upload artifact mới.

## 6. Community và moderation

| Bảng | Trường chính và kiểu | Ràng buộc/index |
|---|---|---|
| `reviews` | id UUID PK; game_id FK; author_id FK; rating smallint; body varchar(4000); status VISIBLE/HIDDEN/DELETED; created_at/updated_at; lock_version | UNIQUE(game_id, author_id), CHECK rating 1..5; index(game_id, status, created_at DESC, id); owner không tự review kiểm tra trong application |
| `comments` | id UUID PK; game_id FK; author_id FK; body varchar(2000); status VISIBLE/HIDDEN/DELETED; created_at/updated_at; lock_version | index(game_id, status, created_at DESC, id); không parent_id trong MVP |
| `library_entries` | user_id FK; game_id FK; created_at | PK(user_id, game_id); index(user_id, created_at DESC, game_id) |
| `follows` | follower_id FK users; creator_id FK users; created_at | PK(follower_id, creator_id); CHECK follower_id != creator_id; index(creator_id) |
| `game_stats` | game_id PK/FK; rating_sum bigint; rating_count bigint; comment_count bigint; library_count bigint; updated_at | Counter không âm; rating average tính từ sum/count, không lưu float làm nguồn chân lý |
| `reports` | id UUID PK; reporter_id FK; game_id FK?; release_id FK?; review_id FK?; comment_id FK?; user_id FK?; reason enum; details varchar(2000); status OPEN/IN_PROGRESS/RESOLVED/DISMISSED; created_at/updated_at | CHECK đúng một target bằng `num_nonnulls`; chống report trùng open của cùng reporter/target; index(status, created_at, id) |
| `moderation_decisions` | id UUID PK; actor_id FK users; release_id FK?; report_id FK?; game_id FK?; action enum; reason varchar(2000); snapshot_sha256?; created_at | CHECK đúng một target; quyết định append-only; release approval bắt buộc snapshot hash hiện tại; actor không là owner |

Rating aggregate cập nhật trong cùng transaction với review insert/edit/hide/delete, khóa review + game_stats theo thứ tự cố định. Nightly reconciliation tính lại từ VISIBLE rows. Query public luôn lọc game/release bị chặn trước khi join stats. Không coi user count hay iframe mở là người chơi thật.

## 7. Operations

| Bảng | Trường chính và kiểu | Ràng buộc/index |
|---|---|---|
| `jobs` | id UUID PK; kind; aggregate_id; requested_by FK users?; generation?; payload jsonb; dedupe_key; status PENDING/RUNNING/SUCCEEDED/DEAD/CANCELLED; attempts; run_after; lease_until?; lease_token UUID?; last_error_code?; created_at/updated_at | UNIQUE dedupe_key; partial index(kind, run_after, id) WHERE status=PENDING; index(lease_until) WHERE RUNNING; requested_by kiểm quyền đọc Operation |
| `idempotency_records` | actor_id UUID; method; route_key; idempotency_key varchar(80); request_hash; response_status?; response_body jsonb?; state IN_PROGRESS/COMPLETED; expires_at | PK(actor_id, method, route_key, idempotency_key); TTL 24h; không persist presigned URL, password hoặc token trong response_body |
| `audit_events` | id UUID PK; actor_id UUID?; action; target_type; target_id; request_id; outcome; metadata jsonb whitelist; created_at | Append-only role; index(target_type, target_id, created_at); actor ID có thể giữ sau ẩn danh, không email/token/raw body |

Email job chứa template ID, user ID và token reference, không raw password/token trong log. Token dùng một lần được tạo/rotate theo nghiệp vụ; retry email không vô hiệu hóa link vừa gửi tùy tiện. Preview URL và URL upload được cấp lại có kiểm soát khi replay idempotency, không lưu secret response vào bảng audit.

## 8. Search và pagination

MVP dùng PostgreSQL: normalized title/summary của **current published snapshot** vào `catalog_search` projection (`game_id FK`, `release_id FK`, `locale vi/en`, `normalized_title text`, `search_text text`, `published_at timestamptz`), PK(game_id, locale). Mỗi locale khả dụng một row, thiếu locale dùng fallback ở query. Projection được dựng lại từ release, không từ draft; public query luôn join game/current release để stale projection không lộ nội dung bị chặn. Bật `unaccent`/`pg_trgm` sau kiểm tra provider; GIN trigram cho tìm gần đúng, `simple` text configuration cho nội dung tiếng Việt, không hứa stemming tiếng Việt.

Tìm kiếm q dài 2–100 ký tự, page size20/max50. Default sort published_at DESC, id DESC dùng keyset cursor. Search dùng score + id, kết quả là snapshot best-effort, không cam kết phân trang cố định khi index đổi; contract mô tả rõ. Không thêm Elasticsearch trước khi EXPLAIN/load test chứng minh PostgreSQL không đạt.

## 9. Retention và migration

| Dữ liệu | Chính sách đề xuất |
|---|---|
| Upload chưa complete | Expire sau 30 phút; cleanup định kỳ, lifecycle safety net 24h; quan sát upload đến muộn và quét lại |
| ZIP nguồn sạch | Giữ 30 ngày sau READY; artifact extracted + manifest giữ theo release; nếu cần archive lâu dài tính thêm quota |
| File bị reject | Cách ly, xóa tự động trong 24h trừ giữ bằng chứng được operator cho phép; metadata verdict giữ 90 ngày |
| Version/release cũ | Giữ ít nhất current + một release rollback đã duyệt; creator chủ động archive, không xóa release đang active/preview |
| Orphan artifact | GC sau ≥72h, xác minh không reference/job/lease; không xóa chỉ bằng so tuổi object |
| Auth token/session | Token hết hạn xóa sau 24h; session cleanup mỗi giờ |
| Job thành công/idempotency | 7 ngày / 24h; dead job90 ngày; payload không có bí mật |
| Log/audit/backup | Log14 ngày; audit180 ngày; backup ngày 14 ngày + tuần 8 tuần; điều chỉnh theo policy thị trường |

Flyway, mỗi migration bất biến sau merge. Chỉ D2 phân bổ số migration; PR dùng `V<UTC timestamp>__description.sql`, CI kiểm duplicate. Expand → deploy tương thích → backfill có resume → contract ở release sau. Không tự downgrade destructive schema khi rollback app. Restore phải chạy reconcile với trạng thái deny mặc định; backup không thay thế bằng chứng đã test restore.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.
