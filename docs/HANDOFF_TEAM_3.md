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

## Phần đã có và chưa có

- Có storefront/Studio vi/en, auth OAuth đã nối contract, profile version/CSRF, session PostgreSQL, provider fixture tests, migration nâng cấp, typed API, CI và cấu hình container local.
- Chưa có OAuth credentials Google/GitHub thật. Provider disabled là trạng thái đúng; không thêm mock login vào ứng dụng.
- Password APIs được giữ nhưng **tắt mặc định**. UI registration/verify/reset đã bổ sung trên nhánh tài khoản với Turnstile; xem PASSWORD_AUTH_SETUP.md; D2/D3 phải cấu hình SMTP và kiểm chứng luồng mail. Không bật cờ chỉ để nút login trông như hoạt động.
- Có Drive direct upload, scan/review/download; HTML5 được giải nén an toàn và phục vụ qua gateway riêng. Có library/review/comment/follow/report. Các tính năng này cần cấu hình và nghiệm thu cách ly; R2 chưa có. Xem HTML5_COMMUNITY_SETUP.md.
- Có CI build/publish images và runbook backup/restore server; chưa deploy slice HTML5/community lên production. GitHub merge không đồng nghĩa website đã public.

## Việc tiếp theo

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| TEAM01 | D2 | Chủ dự án tạo OAuth apps | Kết nối Google/GitHub trên staging | Approve/cancel/state replay/fixation/logout thực, callback cố định, không lưu provider token | Chờ credentials |
| TEAM02 | D3 | TEAM01 và môi trường staging | Runbook deploy/restore/rollback + monitoring | Restore có dữ liệu kiểm chứng, HTTPS cookie, proxy/IP test, lỗi/latency quan sát được | TODO |
| TEAM03 | D1 | Account PR #8, Turnstile/SMTP | Registration/verify/reset vi/en đã code và browser QA; OAuth linking UI còn riêng | Peer review, live SMTP/Turnstile staging trước bật cờ; xem PASSWORD_AUTH_SETUP.md | IN_PROGRESS: code/test xong, chờ cấu hình/nghiệm thu live |
| TEAM04 | D2 | Account baseline thống nhất | Catalog + immutable game release API/DB | Ownership, quota, idempotency, pagination, tests PostgreSQL | VERIFIED: CI 43353325560; peer review pending |
| TEAM05 | D1 | TEAM04 contract | Storefront/Studio/game detail/library/community nối API | Empty/loading/error, desktop/mobile | IMPLEMENTED; browser đã kiểm fixture cách ly |
| TEAM06 | D3 | D2 chốt ingestion contract | R2/scanner runtime và gate security | Direct upload không qua VPS, private quarantine, quota/resource limits, test reject | TODO |
| TEAM07 | D2 | TEAM04, Drive scan | Publish/moderation/game gateway integration | Chỉ bản duyệt được phát hành, revoke được, game origin cách ly | VERIFIED: CI 43353325560; peer review pending |
| TEAM08 | D3 (`tranvinhmanhhung`) | Chủ repo xử lý billing lock | Khôi phục GitHub Actions và chạy full CI trên main | Job thực sự được tạo, contract/FE/PostgreSQL/container checks xanh; lưu run URL và SHA | DONE: run 43189305673, main b95b6bc; xem CI_STARTUP_DIAGNOSTIC.md |

Khi task thay đổi, cập nhật trạng thái và bằng chứng ngay trong PR. Baseline roadmap 2 developer được giữ để trace yêu cầu; bảng trên và ownership hiện tại phân chia việc cho nhóm 3 người, không tự chia thời gian dự án cho 3 để hứa lịch mới.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.

Bằng chứng slice: [CI 43353325560](https://github.com/dangthailinh/gavix/actions/runs/43353325560), [PR #9](https://github.com/dangthailinh/gavix/pull/9), [change log và self-review](CHANGES_HTML5_COMMUNITY_2026-11-13.md). D3 kiểm Checks đúng head cuối (bao gồm gate restore assets/API outage); D1/D2 review contract trước merge.
