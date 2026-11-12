# GAVIX — Quy tắc làm việc cho developer và agent

Đây là quy tắc phối hợp trong `docs/`, bổ sung cho [AGENTS.md ở root](../AGENTS.md). UI/account đã được triển khai; xem [handoff Developer 2](HANDOFF_DEVELOPER_2.md) để dùng đúng nhánh và các lệnh hiện có. CODEOWNERS và một số tooling trong baseline vẫn chưa được tạo.

## 1. Phạm vi và quyền thực hiện

Luôn làm đúng phạm vi đã duyệt và kiểm chứng thực tế trước bàn giao. Chủ dự án đã yêu cầu triển khai UI/tài khoản và sau đó push GitHub để hai developer cộng tác ngày 12/11/2026. Không suy quyền push này thành quyền triển khai website production. Không tự push, publish hoặc deploy ngoài yêu cầu đã có. Không dùng skill `visualize` hoặc `sites` trừ khi người dùng gọi đích danh. Không suy diễn demo/launcher/payment/AI generator là một phần MVP.

Khi xây game demo/mô phỏng/3D theo yêu cầu sau này: tuân thủ quy tắc người dùng về Three.js/WebGL, module trách nhiệm riêng, hình học/động học thật, viewport3D với HUD gọn và animation tự chạy; đây không phải task phải triển khai trong kế hoạch platform hiện tại.

## 2. Ownership

| Phạm vi | Owner cuối cùng | Reviewer |
|---|---|---|
| `apps/web`, UI, i18n, browser E2E, accessibility | D1 | D2 kiểm auth/state/API |
| `apps/backend`, DB/Flyway, ingestion, scanner | D2 | D1 kiểm contract và trải nghiệm lỗi |
| `apps/game-gateway`, R2, proxy, CI/CD, secrets | D2 | D1 kiểm browser/isolation |
| `packages/api-contract` | D2 quản lý merge | Cả D1/D2 bắt buộc review |
| `packages/api-client`, MSW fixtures | D1 generate | D2 xác minh schema |
| `.github`, infra, root manifests/lockfile | D2 điều phối; D1 có thể sửa web jobs theo task | Người còn lại |
| UX/PRODUCT docs | D1 | D2 và chủ sản phẩm nếu đổi phạm vi |
| ARCHITECTURE/DATABASE/SECURITY docs | D2 | D1 |
| ROADMAP/TASKS/ADR | Task owner cập nhật phần mình; thay đổi giao diện chung D2 điều phối | Cả hai |

Ownership không cấm reviewer hỗ trợ; nó xác định ai chịu trách nhiệm và tránh hai người cùng sửa tài nguyên chung. Không có task giao chung “D1+D2” mà không có một owner chính. Chủ sản phẩm quyết định scope/budget/go-live; không mặc định họ là developer thứ ba.

## 3. Git workflow và tránh conflict

- Monorepo trunk-based: `main` luôn xanh, nhánh ngắn `feat/Txx-summary`, `fix/Txx-summary`, `docs/Txx-summary`; branch từ main mới nhất. Chưa cần `develop` hoặc nhiều release branch.
- Một task một PR hoặc một nhóm subtask cùng slice có lý do. Giữ PR nhỏ khoảng 2–5 file nghiệp vụ, chưa tính generated/tests. Task lớn tách A/B trước bắt đầu, không chờ viết xong mới tách.
- Contract PR merge trước; D1 làm UI với mock đúng contract SHA song song D2 backend. Không đợi backend hoàn thiện toàn bộ rồi mới bắt đầu frontend.
- Chỉ D2 phân bổ/tích hợp migration; không sửa migration đã merge. Shared schema/lockfile/root config đặt slot chỉnh sửa; người còn lại rebase trước khi thêm thay đổi.
- Generated client không sửa tay, regenerate từ contract. Không giải conflict lockfile bằng chọn toàn bộ ours/theirs; regenerate bằng manager đã pin, kiểm diff.
- Review ít nhất 1 người; auth/upload/gateway/schema yêu cầu cả hai hiểu ảnh hưởng. Merge tuần tự sau CI trên head mới, dùng squash theo task. Không force-push main hoặc discard thay đổi người khác.
- Commit gợi ý `feat(studio): ...`, `fix(ingestion): ...`, `docs(api): ...`; body PR nêu hành vi trước/sau, task ID, bằng chứng test, migration/rollback và giới hạn còn lại.

Sync15 phút/ngày: task đang làm, contract đang đổi, blocker; demo end-to-end mỗi tuần. Khi blocked>1 ngày, ghi nguyên nhân/owner/ngày cần quyết định, không âm thầm tạo mock behavior khác API. Chốt một slot integration sau mỗi 2–3 task liên quan.

## 4. Coding conventions

TypeScript strict; không `any` để bỏ qua contract; component PascalCase, hook `use...`, function/variable camelCase, feature folder lowercase. Server Components mặc định cho read pages; Client Components chỉ khi tương tác. Không đưa business rule/secret vào browser bundle; API client typed, lỗi hiển thị qua message code.

Java package theo feature và lớp trách nhiệm; DTO dùng record khi phù hợp; constructor injection; controller mỏng, application service có transaction; không trả JPA entity ra API; tránh repository xuyên module. Dùng `Instant`, UUID và `long` cho bytes. No Lombok hoặc mapping framework mặc định nếu record/manual mapping đủ đơn giản; dependency mới phải có lý do.

Ví dụ naming contract, **chỉ minh họa style**, không phải implementation:

```text
Java application interface: PublishingService.requestPublication(actorId, releaseId, expectedVersion)
TypeScript client method: api.requestPublication({releaseId, ifMatch, idempotencyKey})
HTTP DTO field: processingState
DB column: processing_state
Error code: RELEASE_NOT_APPROVED
```

DB parameterized SQL, explicit constraints và query plan cho query nóng. Logging không có secret/raw payload. Comment giải thích lý do và invariant, không kể lại code. Không tạo base class/generic repository/event bus chỉ để phòng tương lai.

## 5. Lệnh phải có sau scaffold

Commands hiện có: install/dev/lint/typecheck/test/build trong README root, Maven test và profile `local` ở **apps/backend**. Bảng dưới giữ **tooling đích của baseline**: `contracts:check`, `test:e2e`, compose, profile `api` và seed command chưa được triển khai. Dùng [handoff](HANDOFF_DEVELOPER_2.md) để chạy bản hiện tại; không coi mọi dòng trong bảng là đã tồn tại.

| Working directory | Lệnh dự kiến | Mục đích |
|---|---|---|
| root | `pnpm install --frozen-lockfile --ignore-scripts` | Bootstrap dependency có lockfile; script cần thiết được review/allowlist trước build |
| root | `docker compose -f infra/compose/dev.yaml up -d postgres mailpit` | Dependency local |
| root | `pnpm --filter @gavix/web dev` | Web dev |
| `apps/backend` (PowerShell) | `.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=local,api` | API local |
| `apps/backend` (Linux) | `./mvnw spring-boot:run -Dspring-boot.run.profiles=local,api` | API local |
| root | `pnpm contracts:check` | OpenAPI lint, breaking diff, generation consistency |
| root | `pnpm lint` và `pnpm typecheck` | Check web/gateway/docs |
| root | `pnpm test` | Unit tests TypeScript |
| `apps/backend` | `./mvnw verify` hoặc `.\mvnw.cmd verify` | Java unit/integration/module boundary |
| root | `pnpm test:e2e` | Playwright với môi trường test đã seed |
| root | `pnpm --filter @gavix/web build` | Production web build |

Toolchain version, file `.env.example` và seed command phải được pin/document sau spike. Không yêu cầu secret prod để chạy test local. Không cài Node/Java/global tool lên máy người dùng chỉ để viết tài liệu.

## 6. Definition of Done

Một task DONE khi: AC cụ thể đạt; kiểm thử đúng rủi ro chạy trên code thật; contract/docs cập nhật; review được chấp thuận; không có regression đã biết mới; bằng chứng runtime/command đính kèm. Với docs-only, kiểm link/consistency/coverage thay cho app runtime chưa tồn tại.

Không ghi “đã test” nếu chỉ lập kế hoạch test. Không thêm test chỉ lặp implementation; ưu tiên state machine, ownership, race, quota và failure recovery. Lỗi suite có trước phải ghi bằng chứng riêng, không tự gộp thành pass.

## 7. Quản lý thay đổi

Luôn làm: kiểm repository/current status, đọc contract liên quan, ghi giả định, giữ backward compatibility, chạy kiểm tra phù hợp. Cần quyết định chủ sản phẩm khi đổi scope/budget/retention/public access hoặc tăng rủi ro đã chấp nhận. Thay đổi kỹ thuật thường nhật trong phạm vi đã duyệt do owner xử lý và peer review; không hỏi lại quyền cho từng thao tác đảo ngược được.

Tuyệt đối không: commit secret, chạy uploaded code trên server, publish trước scan+review, bypass isolation để “cho game chạy”, mở bucket quarantine public, tắt test/security gate để kịp milestone. Khi phát hiện yêu cầu không thể bảo đảm (ví dụ hard CPU cap iframe), giải thích giới hạn và đề xuất scope khả thi.
