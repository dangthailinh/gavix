# GAVIX — Kiến trúc hệ thống

**Bổ sung hiện thực 12/11/2026:** [Drive beta](DRIVE_STORAGE.md) ưu tiên game desktop tải về trước R2. Luồng hiện có: browser → Drive resumable riêng tư; PostgreSQL quản lý quota/lease/review; worker stream qua ClamAV; sau duyệt mở link tải Drive. Module `com.gavix.games`, không Redis/microservice mới. Các phần R2/CDN/HTML5 gateway bên dưới tiếp tục là baseline tương lai. [Thay đổi và mức kiểm chứng](CHANGES_DRIVE_2026-11-12.md).

Trạng thái: baseline MVP được duyệt ngày 12/11/2026. UI và account slice đã có implementation theo [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md); game pipeline/CDN vẫn là thiết kế. Các lựa chọn và phương án loại bỏ: [DECISIONS.md](DECISIONS.md). Security invariants: [SECURITY.md](SECURITY.md).

Hiện thực sau hợp nhất: Java 21, backend `apps/backend` với module identity, PostgreSQL 18.3, một OpenAPI/types generated, CI và Compose local. Identity migrations có hai lịch sử khởi tạo immutable và một đường upgrade chung (MIGRATIONS.md); đây là compatibility dữ liệu, không phải hai backend. Owner D1/D2/D3 theo HANDOFF_TEAM_3.md.

## 1. Kiến trúc tổng thể

```mermaid
flowchart LR
  U[Trình duyệt người dùng] --> EDGE[DNS TLS WAF reverse proxy]
  EDGE --> WEB[Next.js web]
  EDGE --> API[Spring Boot API]
  API --> DB[(PostgreSQL)]
  U -->|Presigned PUT| Q[(R2 quarantine private)]
  API -->|Metadata và ký URL| Q
  DB --> JOB[Worker orchestrator cùng codebase Java]
  JOB --> Q
  JOB --> SCAN[Sandbox extractor + malware scanner]
  SCAN -->|Kết quả có giới hạn| JOB
  JOB --> BUILD[(R2 artifacts private)]
  API -->|Publish/revoke jobs| DB
  JOB --> CTRL[(R2 distribution control private)]
  U -->|iframe trên domain riêng| GW[Cloudflare game gateway Worker]
  GW --> CACHE[Cache API ở edge]
  GW --> CTRL
  GW --> BUILD
  API --> MAIL[Transactional email provider]
```

Đây là Modular Monolith về nghiệp vụ và dữ liệu. API và worker là hai profile/runtime của cùng backend artifact; scanner là môi trường thực thi bị hạn chế, game gateway là adapter phân phối nhỏ. Không xây mạng microservices, service discovery hoặc event broker riêng.

## 2. Domain và trust boundaries

| Bề mặt | Ví dụ minh họa, chưa đăng ký | Quy tắc |
|---|---|---|
| Platform | `app.gavix.example` | Web + `/api/v1/*` cùng origin; cookie host-only |
| Media đã chuẩn hóa | `media.gavix.example` | Chỉ ảnh raster đã decode/re-encode; không HTML/SVG |
| Game public | `r-{releaseId}.gavix-play.example.net` | Khác registrable domain với platform; mỗi release một origin |
| Game preview | `p-{previewToken}.gavix-play.example.net` | Opaque bearer token 128 bit, TTL 5 phút; origin riêng, no-store |
| Upload | R2 S3 API endpoint | Presigned URL cho một object, không session GAVIX |

Các địa chỉ `.example` chỉ minh họa, không thể triển khai nguyên xi. Production cần tên miền sở hữu thật, wildcard DNS/TLS một cấp cho game, Worker route bao phủ mọi path; không có fallback proxy tới VPS nếu Worker lỗi.

Ứng dụng không đặt cookie Domain `.gavix.example`; game domain không có tài khoản, endpoint nhạy cảm hoặc secret. Browser gửi asset trực tiếp đến gateway, không dùng Next.js rewrite để stream game. Reverse proxy chỉ route JSON API, giới hạn body mặc định 1 MiB; ZIP bị từ chối trên origin.

## 3. Module backend

| Module | Sở hữu | Interface công khai nội bộ |
|---|---|---|
| identity | User, role, password, verification, session | `CurrentUser`, kiểm tra capability, public profile |
| catalog | Game draft, tags, public read model | Query game; cập nhật draft có optimistic lock |
| publishing | Version, release snapshot, publish/withdraw | State machine release, current-release switch |
| ingestion | Upload session, quota, artifact manifest, scan results | Issue/complete upload, queue processing |
| community | Review, comment, follow, library | Các thao tác theo user/game; rating aggregate |
| moderation | Release review, report, decision, suspension | Quyết định có actor/reason và audit |
| operations | Durable jobs, audit sink, email delivery, reconciliation | Enqueue idempotent job; health và metric |

Mỗi module có `api`, `application`, `domain`, `infrastructure`. Bên ngoài không gọi repository/entity của module khác; gọi application interface và dùng ID/DTO. FK giữa bảng được phép vì dùng chung DB. Query công khai có projection SQL đọc nhiều bảng qua một catalog query adapter có owner rõ; tránh chép business rule sang Next.js.

Transaction nằm ở application service. Các thao tác thay đổi state + enqueue job dùng **một transaction PostgreSQL**. Không publish event in-memory rồi coi là đã giao; `jobs` là durable handoff cho MVP, chưa thêm bảng outbox thứ hai với cùng mục đích.

## 4. Monorepo dự kiến

```text
gavix/
  apps/
    web/                       # D1: Next.js App Router, TypeScript
      src/app/[locale]/
      src/features/{catalog,auth,studio,player,community,moderation}/
      src/components/ui/
      messages/{vi,en}.json
    backend/                   # D2: Maven, Spring Boot API + worker profiles
      src/main/java/com/gavix/{identity,catalog,publishing,ingestion,community,moderation,operations}/
      src/main/resources/db/migration/
      src/test/
    game-gateway/              # D2: Cloudflare Worker, adapter TypeScript
  packages/
    api-contract/openapi.yaml  # Contract chuẩn sau P0; hiện chỉ thiết kế API.md
    api-client/                # TypeScript generated; không sửa tay
    ui/                        # Chỉ tách component thật sự dùng chung; chưa bắt buộc
  infra/{compose,scanner,proxy,cloudflare}/
  tests/{contracts,e2e,security,load,fixtures}/
  docs/                        # Bộ tài liệu này
  .github/workflows/
  CODEOWNERS
  AGENTS.md                    # P1 tạo quy tắc root từ docs/AGENTS.md
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
```

Không thêm Nx/Turborepo khi pnpm scripts đủ dùng. Java dùng Maven Wrapper và BOM của Spring Boot. Pin major + patch thực tế trong P0/P1 sau kiểm tra tương thích; ứng viên Java 21 LTS, Spring Boot 4.1.x, Next.js 16.x, PostgreSQL 18.x. Đây không phải yêu cầu chạy bản preview/latest tự động; kiểm tra hỗ trợ của SDK S3, security và migration trước chốt. [Spring Boot requirements](https://docs.spring.io/spring-boot/system-requirements.html).

## 5. Luồng đăng nhập và đọc dữ liệu

1. Browser truy cập `/vi` hoặc `/en`; reverse proxy chuyển web route tới Next.js, `/api/v1` tới Spring.
2. Spring Security quản lý session trong PostgreSQL qua Spring Session JDBC; cookie `__Host-gavix-session`, Secure, HttpOnly, SameSite=Lax, Path=/, không Domain. [Spring Session JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html).
3. CSRF token lấy qua endpoint cùng origin, gửi header ở mọi mutation, kể cả login/logout. Backend kiểm tra Origin ở request unsafe và phân quyền từng resource.
4. SSR chỉ forward cookie khi cần dữ liệu của chính user; không forward arbitrary incoming header. Auth/profile/studio/library/admin dùng `no-store` và response private.
5. Catalog SSR dùng public JSON/projection có TTL 30s; HTML SSR baseline không shared-cache để tránh nonce CSP/session bị tái sử dụng. Cache key dữ liệu bao gồm locale/query/sort. Server fetch sử dụng internal API base cố định. Invalidate khi publish/moderate; cache không được trộn nội dung cá nhân. [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting).

## 6. Luồng upload, xử lý và xét duyệt

```mermaid
sequenceDiagram
  participant C as Creator browser
  participant A as API
  participant R as R2 quarantine
  participant W as Processing worker
  participant M as Moderator
  C->>A: Tạo version + upload session, reserve quota
  A-->>C: PUT URL, required headers, expiresAt
  C->>R: Upload trực tiếp
  C->>A: Complete(uploadId)
  A->>R: HEAD xác minh size/metadata
  A->>A: Transaction QUEUED + durable job
  A-->>C: 202 + trạng thái
  W->>R: GET bytes theo key immutable
  W->>W: Hash, scan, giải nén giới hạn, manifest
  W->>W: Ghi artifact private và xác nhận đầy đủ
  W->>A: Version READY trong DB
  C->>A: Tạo release snapshot + submit
  M->>A: Preview đã scan; approve/reject
  C->>A: Publish release được approve
```

Baseline dùng **single PUT**, ZIP ≤100 MiB. Multipart/resume sau MVP; UI nói rõ retry file sẽ upload lại. URL chỉ dùng cho R2 S3 domain, không dùng custom CDN hostname; CORS phải cấu hình cho app origin. [R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/), [R2 CORS](https://developers.cloudflare.com/r2/buckets/cors/).

Signed request bắt buộc `If-None-Match: *` cho object key ngẫu nhiên để không overwrite file đã scan; có spike xác nhận SDK/browser ký và gửi header đúng. SHA-256 do worker tính; client hash/ETag chỉ là dữ liệu kiểm tra, ETag không được coi là SHA-256. Không cấp quyền delete/list/complete multipart hoặc credential R2 cho browser. [R2 conditional operations](https://developers.cloudflare.com/r2/api/s3/conditional-operations/).

Upload được chấp nhận về mặt nghiệp vụ chỉ sau HEAD + byte limits + scan. Presigned PUT không được coi là hard pre-ingress byte quota: client có thể gửi file lớn hơn khai báo; phải quarantine, từ chối, xóa và đo abuse. Chi tiết TOCTOU, cleanup và reservation nằm trong SECURITY/DATABASE.

Worker orchestrator có credential và DB access giới hạn; child sandbox xử lý bytes **không có mạng, credential hay DB access**. Orchestrator tải blob vào vùng tạm, gọi scanner qua interface cố định, xác minh kết quả và upload output. Không đưa Docker socket cho API. Scanner daemon không gọi API nghiệp vụ.

## 7. State machines và phát hành

| Resource | Trạng thái và chuyển hợp lệ |
|---|---|
| Upload | ISSUED → RECEIVED → ACCEPTED; ISSUED → EXPIRED/CANCELLED; RECEIVED → REJECTED |
| Version | AWAITING_UPLOAD → QUEUED → PROCESSING → READY; PROCESSING → REJECTED hoặc FAILED; FAILED → QUEUED chỉ retry hệ thống |
| Release | DRAFT → IN_REVIEW → APPROVED/REJECTED; APPROVED → PUBLISHING → PUBLISHED; PUBLISHED → WITHDRAWN; WITHDRAWN → PUBLISHING chỉ khi approval còn hiệu lực; bất kỳ trạng thái nào → REVOKED khi moderation chặn |
| Game | DRAFT/ARCHIVED → PUBLISHED → ARCHIVED; DRAFT/PUBLISHED/ARCHIVED → SUSPENDED; gỡ suspension trở về DRAFT, không tự public |
| Distribution | DISABLED → ENABLING → ENABLED → DISABLING → DISABLED; lỗi đồng bộ giữ pending/error, không báo hoàn thành giả |

Một version READY có thể được gắn vào release metadata mới mà không upload lại. Snapshot immutable ngay khi tạo release; sửa game draft phải tạo release mới. REJECTED tạo release mới; REVOKED là terminal, không được republish. Rollback về WITHDRAWN chỉ khi approval/hash/policy vẫn hợp lệ và game không suspended. Approval gắn chính xác release, version hash, manifest hash và danh sách media.

Withdraw current release hoặc archive game sẽ bỏ current pointer và đặt game ARCHIVED; trang công khai không fallback sang draft. Bản PUBLISHED cũ được đánh dấu WITHDRAWN khi disable hoàn tất sau publish bản mới. Upload quá cỡ/hết hạn trước enqueue có thể tạo session mới cho version AWAITING_UPLOAD; version bị malware REJECTED cần version mới. DELETE upload chỉ cho ISSUED; QUEUED/PROCESSING không hủy giữa chừng từ browser.

Publish coordinator kiểm tra lại approval, owner, game không suspended và generation hiện tại; ghi distribution record rồi atomically đổi `games.current_release_id`. Chỉ khi cả hai bước thành công mới trả PUBLISHED. Old release được disable sau khi current pointer đổi; lỗi disable hiện rõ và retry, có thể tồn tại một khoảng overlap ngắn của hai bản đều đã duyệt. Không gỡ bản cũ trước khi bản mới sẵn sàng.

Revoke ưu tiên an toàn: transaction đặt game/release bị chặn, xóa current pointer hoặc khóa play, tăng generation và enqueue disable. UI/catalog ngừng cung cấp link ngay theo DB; API trả 202 cho tới khi control object disabled được xác nhận. Quy trình reconcile sửa mọi trường hợp DB/object store lệch sau crash. Object storage và DB không có distributed transaction.

## 8. Gateway, cache và thu hồi

R2 chia bucket/credential: quarantine; artifacts; media; distribution-control; backup tách quyền. Tất cả private. Không bật `r2.dev` hoặc public custom domain cho artifacts/quarantine. Gateway có read-only binding tới artifacts và control; không đọc quarantine.

Mỗi request game đi qua gateway theo thứ tự:

1. Validate hostname release ID, path canonical, method GET/HEAD; reject URL/path bất thường; không dùng arbitrary origin URL.
2. Đọc control record từ R2 hoặc bản cache **tuổi tối đa 30 giây**, kiểm tra `enabled`, generation, manifest/prefix. Cache tuổi tính từ lúc bắt đầu đọc authoritative record, không reset khi cache hit. R2 lỗi và bản control hết hạn thì fail closed.
3. Chỉ sau authorization mới đọc asset cache hoặc R2. Cache key chứa releaseId + manifestHash + normalizedPath + representation; query không tham gia nếu chỉ là cache-buster và game contract không dùng query chọn file.
4. Gắn CSP, sandbox, MIME, nosniff, referrer và policy do nền tảng quyết định. Không dùng header do uploader chỉ định.
5. Browser nhận `Cache-Control: no-store` cho HTML và `no-cache, max-age=0, must-revalidate` cho asset trong baseline. Cache nội bộ edge lưu bytes immutable 7 ngày. 304 cũng phải đi qua bước gate; không cấu hình cache bên ngoài Worker để bỏ qua kiểm tra.

Mục tiêu test: request mới bị chặn ≤60 giây **sau khi ghi disabled control record thành công**, với cache control ≤30 giây; thời gian từ lúc bấm revoke đến ghi thành công được theo dõi riêng, mục tiêu p95 ≤30 giây ở tải chuẩn. Không hứa thu hồi bytes đã tải, phiên đang chạy, browser độc hại hoặc nội dung đã bị sao chép.

Control record có `releaseId`, `generation`, `enabled`, `artifactPrefix`, `manifestHash`, `updatedAt`. Writer dùng conditional ETag/If-None-Match và không giảm generation. Job stale không được đọc lại ETag rồi ghi state cũ; phải so sánh với DB desired generation. Publish/revoke được serialize theo game; tombstone disabled được giữ, không xóa để tránh job cũ hồi sinh release.

Lựa chọn R2 control tận dụng strong consistency của object operations; cache ở edge vẫn có độ trễ riêng. Dùng **Cache API trong Worker**, không bật cơ chế Workers Caching trả response trước khi Worker chạy. Cache API không tự replicate toàn cầu; không coi `cache.delete()` là purge toàn cầu. [R2 consistency](https://developers.cloudflare.com/r2/reference/consistency/), [Cloudflare Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/).

## 9. Queue và consistency

PostgreSQL `jobs` dùng claim transaction ngắn với `FOR UPDATE SKIP LOCKED`, lease/fencing token, heartbeat và retry exponential + jitter; không giữ transaction mở trong lúc scan/copy. Worker crash được lease recovery; completion phải khớp lease token. Handler idempotent theo `dedupe_key` và generation. [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html).

Ingestion worker concurrency 1 ban đầu; control-plane jobs (publish/revoke/email) có pool riêng để ZIP lớn không chặn gỡ game. Tối đa 3 lần tự retry lỗi hạ tầng, lỗi malware/format không retry. Failed job có DLQ logic và UI/operator retry có audit. Reconciliation chạy định kỳ: upload expired, reservation thất lạc, pending publish, missing artifacts, orphan files; không biến object chỉ có trên storage thành game public.

## 10. Mở rộng có điều kiện

Tách scanner sang host riêng ngay khi production; API/web/DB có thể chung một VM giai đoạn đầu để tiết kiệm. Nâng VPS/index/query trước scale ngang; đưa DB ra managed khi nhu cầu backup/HA hoặc tải chứng minh cần. Thêm Redis khi session/cache/rate-limit đa replica có số đo; không chuyển queue chỉ vì tăng vài worker. Tách ingestion service khi tài nguyên và nhịp release độc lập thật sự cần; API contract đã cô lập adapter storage cho bước này.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.
