# GAVIX — Bàn giao cho nhóm 3 người

Cập nhật 12/11/2026 sau yêu cầu hợp nhất và merge/push của chủ dự án. Đọc file này trước tài liệu bàn giao D2 cũ. [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md) ghi thay đổi, lý do và kiểm chứng; [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md) có lệnh chạy thực tế.

## Trách nhiệm

| Vai trò | Thành viên | Owner chính | Review bắt buộc theo quy trình nhóm |
|---|---|---|---|
| D1 | `dangthailinh` | `apps/web`, UX, vi/en, typed client, browser tests; quyết định phạm vi sản phẩm | D2 review API/auth, D3 review khả năng kiểm thử |
| D2 | `nkhanh23` | `apps/backend`, identity/domain, SQL/schema, migration, storage/ingestion | D1 review contract/UX; D3 review migration/vận hành |
| D3 | `tranvinhmanhhung` | `.github`, `infra`, CI, proxy, kiểm thử tích hợp, monitoring/backup/restore | D2 review security/infrastructure; D1 review browser |

Đây là phân công khởi đầu theo phạm vi đã trao đổi, không phải cấm hỗ trợ nhau. Một task luôn có một owner chính. Thay đổi GitHub access thực tế cần kiểm tra ở repository Settings; tên trong bảng không tự cấp quyền. Người được mời phải chấp nhận invitation để clone private repo.

## Nguồn chuẩn duy nhất

```text
apps/web/                    Next.js + TypeScript, D1
apps/backend/                Spring Boot 4.1.2, Java 21, JDBC/Flyway, D2
packages/api-contract/       OpenAPI + generated TypeScript types
scripts/contracts.mjs        validate/generate/check drift
infra/compose/               PostgreSQL dev + local container integration
infra/proxy/                 proxy chuẩn hóa IP/header, D3
.github/workflows/ci.yml     checks trước merge
docs/                        quyết định, setup, thay đổi và backlog
```

**[Frontend đầy đủ: apps/web](../apps/web/)**; **[backend duy nhất: apps/backend](../apps/backend/)**. Hai thư mục gốc `frontend/` (chỉ có .gitkeep) và `backend/` (chỉ còn README chuyển chỗ) đã được xóa theo yêu cầu dọn repository. Không dựng backend/frontend thứ hai cạnh `apps/`. Không tự tạo lại OpenAPI riêng trong backend; sửa `packages/api-contract/openapi.yaml` và chạy `pnpm contracts:generate`. Xem [README frontend](../apps/web/README.md) để tìm màn hình và lệnh chạy.

Nhánh Docker đã tích hợp lên main qua `d601a23`/`7c70865`; Swagger UI ở `32f5040` và storefront đơn giản ở `b95b6bc` cũng đã có trên main. Người tiếp tục các nhánh cũ cần đối chiếu main mới trước khi rebase/cherry-pick, giữ `infra/compose`, proxy, flags và đường dẫn `apps/backend`; không khôi phục runtime `backend/` hoặc thay toàn bộ cấu hình đang được CI kiểm tra. Xem [Docker](DOCKER.md), [UI](CHANGES_UI_2026-11-12.md) và [CI đã khôi phục](CI_STARTUP_DIAGNOSTIC.md).

## Bắt đầu công việc

```bash
git clone https://github.com/dangthailinh/gavix.git
cd gavix
git switch main
git pull --ff-only
git switch -c feat/TASK-short-name
pnpm install --frozen-lockfile --ignore-scripts
```

Chạy theo [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md). Nếu đã checkout nhánh auth/UI cũ, commit/stash công việc của mình trước, fetch rồi tạo nhánh từ main mới. Chuyển riêng thay đổi chưa tích hợp bằng cherry-pick có review; không copy lại nguyên `backend/` hoặc force-push main.

## Quy trình một thay đổi

1. Ghi task ID, owner, dependency, deliverable và acceptance criteria trong [TASKS.md](TASKS.md). Owner nhận slot khi đụng schema/contract/root lockfile.
2. Contract thay đổi: D2 sửa OpenAPI, D1 review DTO/error/redirect, D3 thêm test tương ứng. Merge contract trước hoặc cùng slice FE/BE có đầy đủ kiểm thử.
3. Migration mới chỉ ở `db/upgrade/`, D2 cấp version; xem [MIGRATIONS.md](MIGRATIONS.md). Không sửa migration đã dùng chung, không TRUNCATE DB đồng đội.
4. PR nêu hành vi trước/sau, lệnh kiểm thử, migration, config, rủi ro và rollback. Auth/schema/proxy cần review của một người khác có hiểu boundary liên quan. Chủ dự án đã yêu cầu agent tự kiểm tra và merge lần hợp nhất này; không coi đó là bỏ review cho các PR sau.
5. CI xanh trên head mới rồi merge tuần tự. Không đổi test kỳ vọng chỉ để che regression; thay đổi hành vi cần lý do trong PR và docs.
6. Mỗi PR cập nhật tài liệu gần code và thêm một entry Markdown: ngày, task/PR, thay đổi, lý do, config/migration, verification, phần còn thiếu, owner tiếp theo. Không ghi secrets hoặc dữ liệu người dùng vào docs.

Lượt hợp nhất ban đầu gặp billing lock nên GitHub không khởi tạo được job. Chủ repo đã xử lý; [run 43189305673](https://github.com/dangthailinh/gavix/actions/runs/43189305673) trên main `b95b6bc` đã pass đầy đủ contract/FE/Swagger/39 backend tests/build/container smoke. TEAM08 hoàn tất; [CI_STARTUP_DIAGNOSTIC.md](CI_STARTUP_DIAGNOSTIC.md) giữ lịch sử và runbook. Các PR tiếp theo vẫn phải kiểm CI trên head của chính PR; việc cấu hình required status checks/branch protection chưa được thực hiện trong lượt này.

## Bổ sung Drive beta ngày 12/11/2026

Theo yêu cầu mới, ưu tiên Drive cho game desktop tải về; R2/WebGL gateway hoãn. Đọc [DRIVE_STORAGE.md](DRIVE_STORAGE.md) và [change log/task Drive](CHANGES_DRIVE_2026-11-12.md) trước khi tiếp tục TEAM04–TEAM07. Slice này bổ sung metadata game/version, direct Drive upload, private scan/review/publish/download và UI; không tự hoàn tất toàn bộ MVP/social/WebGL. Drive/OAuth thật còn thiếu credentials, tính năng mặc định tắt; R2 fixture không phải dependency.

## Phần đã có và chưa có

- Có storefront/Studio vi/en, auth OAuth đã nối contract, profile version/CSRF, session PostgreSQL, provider fixture tests, migration nâng cấp, typed API, CI và cấu hình container local.
- Chưa có OAuth credentials Google/GitHub thật. Provider disabled là trạng thái đúng; không thêm mock login vào ứng dụng.
- Password APIs được giữ nhưng **tắt mặc định**. D1 cần làm UI registration/verify/reset trước khi bật cho người dùng; D2/D3 phải cấu hình SMTP và kiểm chứng luồng mail. Không bật cờ chỉ để nút login trông như hoạt động.
- R2/player chưa có. Studio giữ export local HTML5 và bổ sung Drive beta riêng cho native downloads theo runbook trên; upload/publish vẫn cần bật cấu hình và nghiệm thu với Drive/scanner thật.
- Docker Compose được cung cấp cho local integration; chưa phải deployment production có TLS/domain/backup. GitHub merge không đồng nghĩa website đã public.

## Việc tiếp theo

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| TEAM01 | D2 | Chủ dự án tạo OAuth apps | Kết nối Google/GitHub trên staging | Approve/cancel/state replay/fixation/logout thực, callback cố định, không lưu provider token | Chờ credentials |
| TEAM02 | D3 | TEAM01 và môi trường staging | Runbook deploy/restore/rollback + monitoring | Restore có dữ liệu kiểm chứng, HTTPS cookie, proxy/IP test, lỗi/latency quan sát được | TODO |
| TEAM03 | D1 | Contract UI password được duyệt | Registration/verify/reset/link UI vi/en nếu tiếp tục scope này | Liên kết mail hoạt động, CSRF, lỗi/rate limit, E2E; không bật mặc định trước nghiệm thu | TODO |
| TEAM04 | D2 | Account baseline thống nhất | Catalog + game draft API/DB | Ownership, optimistic lock, pagination, metadata persist và tests PostgreSQL | TODO |
| TEAM05 | D1 | TEAM04 contract | Storefront/Studio nối dữ liệu thật | Empty/loading/error đúng, không mất draft sau reload, desktop/mobile | TODO |
| TEAM06 | D3 | D2 chốt ingestion contract | R2/scanner runtime và gate security | Direct upload không qua VPS, private quarantine, quota/resource limits, test reject | TODO |
| TEAM07 | D2 | TEAM04, TEAM06 | Publish/moderation/game gateway integration | Chỉ bản duyệt được phát hành, revoke được, game origin cách ly | TODO |
| TEAM08 | D3 (`tranvinhmanhhung`) | Chủ repo xử lý billing lock | Khôi phục GitHub Actions và chạy full CI trên main | Job thực sự được tạo, contract/FE/PostgreSQL/container checks xanh; lưu run URL và SHA | DONE: run 43189305673, main b95b6bc; xem CI_STARTUP_DIAGNOSTIC.md |

Khi task thay đổi, cập nhật trạng thái và bằng chứng ngay trong PR. Baseline roadmap 2 developer được giữ để trace yêu cầu; bảng trên và ownership hiện tại phân chia việc cho nhóm 3 người, không tự chia thời gian dự án cho 3 để hứa lịch mới.
