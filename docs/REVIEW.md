# GAVIX — Tự review kiến trúc và kiểm chứng bộ kế hoạch

Ngày12/11/2026. Đây là **review thiết kế/tài liệu**, không phải xác nhận ứng dụng đã chạy hoặc đã an toàn trong production. Kết luận: kế hoạch đủ cấu trúc để người dùng duyệt và giao việc; các rủi ro runtime phải được giải quyết bằng spike/gate, không được coi là đã vượt qua.

## 1. Findings đã cải thiện trong tài liệu

| ID | Mức độ nếu không xử lý | Thiếu sót tìm thấy | Cải thiện đã đưa vào kế hoạch | Nơi kiểm chứng implementation |
|---|---|---|---|---|
| R01 | Critical | Chỉ gỡ catalog vẫn để asset URL/cache phục vụ game | R2 private; gateway authorization trước cache/304/range; TTL control; tombstone | T005/T055/T070 |
| R02 | Critical | Scan xong nhưng uploader overwrite object | Signed create-only key, hash bytes thật, immutable artifact/manifest; source key không reuse | T004/T037/T041 |
| R03 | Critical | Duyệt file nhưng metadata/ảnh thay sau duyệt | Release snapshot immutable ngay từ lúc tạo, media FK, approval gắn hash | T043/T053 |
| R04 | High | Dùng cùng game origin gây storage/SW ảnh hưởng giữa game | Registrable domain riêng, hostname riêng mỗi release, worker-src none, no session trong frame | T007/T044/T050 |
| R05 | High | Preview token chỉ ở query/index làm asset fail hoặc phụ thuộc cookie bên thứ ba | Hostname bearer ngắn hạn; grant hash/expiry; root paths hoạt động; preview no-store | T007/T045/T049 |
| R06 | High | Scanner có toàn bộ DB/R2 credential sẽ tăng thiệt hại nếu parser bị khai thác | Orchestrator có quyền hạn chế; child sandbox không mạng/secret; scan host riêng | T006/T039/T040/T052 |
| R07 | High | Presigned URL bị mô tả như hard pre-ingress byte cap | Nêu rõ giới hạn; HEAD/stream enforcement, quota reservation, janitor, creator beta có kiểm soát | T004/T038/T042 |
| R08 | High | ZIP lớn chiếm hàng đợi làm revoke chậm | Control queue/pool tách ingestion; ưu tiên revoke; alert pending và fail closed | T013/T055/T074 |
| R09 | High | Stale retry hoặc restore làm game bị cấm sống lại | Generation+CAS+lease fencing; tombstone không GC; restore denied và đối chiếu ledger độc lập | T070/T073/T083 |
| R10 | High | Hứa iframe giới hạn cứng CPU/RAM của game | Nêu giới hạn browser; Stop hủy iframe, moderation/compatibility contract; không hứa sandbox tuyệt đối | T048/T079 |
| R11 | High | Cache SSR cá nhân hoặc nonce CSP không đúng | Chỉ cache public projection, HTML SSR baseline không shared-cache, auth/private no-store | T021/T031/T076 |
| R12 | Medium | Rollback không có transition hợp lệ, rút current release làm game PUBLISHED không có pointer | WITHDRAWN được publish lại có guard; REVOKED terminal; withdraw current→ARCHIVED; current FK cùng game | T054/T055/T070 |
| R13 | Medium | API featured/async operation chưa có mapping DB/owner rõ | Thêm featured_games, jobs.requested_by, Operation kinds và projection rule; bổ sung DTO audit/scan/history | T013/T068/T070 |
| R14 | Medium | Search projection có PK mơ hồ và có thể đọc draft/stale state | PK(game_id, locale), snapshot-only projection, join live state khi public query | T024/T025 |
| R15 | Medium | Dự toán chỉ storage GB, bỏ request/CPU/extracted versions | Cost model R2 A/B và Worker CPU; free tier theo account; rounding; ngân sách VM riêng | T072/T074/T075 |
| R16 | Medium | Chia tổng ngày công cho 2 che bottleneck backend | Tính effort theo owner; 90task/86ngày; D2 cần53,5ngày, roadmap16–18tuần | Review lịch sau P0 |
| R17 | Medium | API có schema tên nhưng chưa mô tả limit/error/permission đầy đủ | DTO catalog, Problem Details, role/ownership, cursor, ETag/idempotency và bounded lists | T002/T003/T020 |
| R18 | Medium | Chỉ có DB backup chưa phục hồi được game hoặc privacy request | Artifact/manifest backup, revoke ledger, deletion/retention runbook, restore trên host trống | T073/T081/T083 |
| R19 | High | DTO public chứa trạng thái follow/quyền sửa của người xem có thể bị shared-cache | Loại field cá nhân khỏi public DTO; membership/my-review có endpoint no-store; UI suy quyền hiển thị, backend giữ authorization | T032/T058/T062/T064 |

## 2. Rủi ro còn lại và điều kiện chặn

| ID | Điều chưa được chứng minh | Owner | Hạn chốt | Nếu không đạt |
|---|---|---|---|---|
| V01 | Domain/TLS/wildcard route, R2 conditional PUT và SDK/browser CORS thực tế | D2 | P0 | Điều chỉnh delivery/upload ADR trước implementation tiếp |
| V02 | CSP/preview/game corpus trên Safari/Android/iOS thực | D1 | Spike P0, xác nhận P5 | Thu hẹp support matrix hoặc hoãn public; không tháo sandbox |
| V03 | Người kiểm duyệt, chính sách tuổi/privacy/rights và kênh support | Chủ sản phẩm; D1 điều phối | P0 quyết định, trước beta hoàn tất | Chỉ thử private, không public beta |
| V04 | Báo giá VM/Access/email/backup/region trong ngân sách | D2 + chủ sản phẩm | Trước provision | Re-scope hoặc tăng budget có quyết định |
| V05 | CPU/RAM/browser abuse và oversize bytes đã vào R2 | D2; chủ sản phẩm chấp nhận residual risk | P0/P3 | Beta creator hạn chế, quotas/stop upload; không hứa hard cap chưa có |
| V06 | Revoke deadline, load capacity, recovery RPO/RTO | D2 | P4/P5 | Không ghi production-ready; sửa hoặc đổi SLO có quyết định |
| V07 | Toolchain compatibility và security advisories tại ngày bắt đầu | D2 | P0, mỗi release | Pin bản được hỗ trợ, kiểm lại; không dùng bản preview chỉ vì số mới |

Approval cần người dùng xác nhận A01–A09 trong README. Các điểm V01–V07 đã có task/gate; không phải “TODO vô chủ”. Kế hoạch không che việc hai developer cần moderator và quyền cloud/thiết bị để vận hành thực tế.

## 3. Traceability theo yêu cầu người dùng

| Yêu cầu | Nơi đáp ứng |
|---|---|
| Kiểm repository trước đề xuất | README: workspace inspection |
| Vision/MVP, khám phá/chơi/upload/cộng đồng/library/vi-en | PRODUCT + UX + US01–US12 |
| Next.js/TypeScript/Spring/PostgreSQL/R2; không overengineering | ARCHITECTURE + ADR001–008 |
| Direct upload, malware, moderation, origin/resource/CDN | ARCHITECTURE + SECURITY + API + OPERATIONS |
| DB schema, API contracts | DATABASE + API; OpenAPI thực là task sau duyệt |
| Monorepo/modules/coding/Git/conflict | ARCHITECTURE + AGENTS |
| Hai developer làm song song | ROADMAP + TASKS, owner từng task |
| Milestone/dependency/AC/status/testing | ROADMAP + TASKS + TESTING |
| Chi phí/performance/scalability/production | OPERATIONS + TESTING + P5 |
| Tài liệu Markdown đúng 8tên bắt buộc | README, AGENTS, ARCHITECTURE, DATABASE, API, SECURITY, ROADMAP, TASKS trong docs/ |
| Giả định/điểm xác minh/quyết định | README A01–A09 + DECISIONS + V01–V07 |
| Tự review và cải thiện, chưa implementation | Tài liệu này; chỉ artifacts Markdown và script kiểm tài liệu trong work/ |

## 4. Kiểm chứng tài liệu

Kiểm tra bằng script cục bộ dành riêng cho bộ tài liệu: 15 Markdown files; 8 file bắt buộc có mặt; mỗi task có 9 cột đầy đủ; ID T001–T090 duy nhất; owner D1/D2; toàn bộ TODO; dependencies tồn tại và không tạo chu trình; effort D1=32,5/D2=53,5; relative links tồn tại; code fences và số cột bảng hợp lệ. Snapshot trong outputs được đối chiếu SHA-256 với docs/ và ZIP được kiểm từng entry/bytes.

Các số trên là kiểm chứng **cấu trúc tài liệu**, không tự chứng minh mọi quyết định kiến trúc đúng. Review ngữ nghĩa đã rà lại state machine, permission/DTO/DB mapping, scope, source/current-price assumptions, cache/private boundaries và lịch phụ thuộc; các điểm phải thử runtime được giữ ở mục2 và TESTING.

Không tạo application scaffold, dependency manifest, migration thực thi, OpenAPI implementation artifact hoặc cloud resource. Trong lần lập kế hoạch ban đầu không khởi tạo Git, push, publish hay deploy. Sau đó người dùng đã duyệt kế hoạch và yêu cầu tạo repository, push tài liệu, mời `nkhanh23` cộng tác. Đây là bước chuẩn bị repository; chưa có application implementation hay deployment.
