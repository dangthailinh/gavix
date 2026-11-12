# GAVIX — Bàn giao cho Developer 2

> Tài liệu lịch sử trước hợp nhất. Nguồn hiện tại: [HANDOFF_TEAM_3.md](HANDOFF_TEAM_3.md), [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md). Các lệnh H2, test count và trạng thái nhánh bên dưới mô tả thời điểm cũ.

Cập nhật **12/11/2026**, múi giờ Asia/Bangkok. Người nhận: `nkhanh23` (D2 — backend, database, storage, security và infrastructure). Đã xác nhận quyền **write** trên repository private `dangthailinh/gavix`.

## 1. Lấy đúng code để làm tiếp

Nhánh bàn giao: **`feat/account-platform-ui`**. Nhánh này chứa UI, account backend và tài liệu triển khai; PR vào `main` là điểm review/tích hợp. Trong lúc PR chưa merge, clone mặc định `main` sẽ chưa có đầy đủ phần UI/account này.

```sh
git clone --branch feat/account-platform-ui https://github.com/dangthailinh/gavix.git
cd gavix
git switch -c feat/D2-postgres-verification
```

Nếu đã clone và đang có việc chưa commit: commit vào nhánh riêng trước, không reset/checkout đè lên thay đổi đó. Sau khi working tree sạch:

```sh
git fetch origin
git switch -c feat/D2-postgres-verification origin/feat/account-platform-ui
```

Khi PR bàn giao đã merge, các task mới branch từ `origin/main` mới nhất. Không cần reimplement UI hoặc tạo thêm hệ thống auth song song.

## 2. Lưu ý quan trọng về hai cấu trúc scaffold

Đã fetch và đồng bộ commit `c99777f` của `nkhanh`: **chore: add backend scaffold and frontend placeholder**. Commit đó được giữ nguyên trong lịch sử và nội dung `backend/`, `frontend/`; không bị ghi đè hoặc xóa.

| Đường dẫn | Trạng thái hiện tại | Cách sử dụng |
|---|---|---|
| `apps/web/` | Next.js UI đã chạy/test | Frontend hoạt động của nhánh bàn giao |
| `apps/backend/` | Spring Boot account API đã chạy/test | Backend mà frontend đang proxy tới |
| `packages/api-contract/openapi.yaml` | 8 operations account API | Contract hiện thực D1/D2 cùng dùng |
| `backend/` | Scaffold độc lập từ commit `c99777f` | Giữ để D2 review và hợp nhất; chưa được nối với UI |
| `frontend/` | `.gitkeep` từ scaffold | Chưa có UI trong thư mục này |

Khác biệt cần D2 review: `backend/` đặt Java 21, Maven 3.10.0, có JPA/mail/actuator; `apps/backend/` target Java 17 (đã chạy JDK 21), Maven 3.9.16, hiện dùng JdbcTemplate và OAuth. Cả hai Spring Boot 4.1.2. Đây là hai app riêng, không phải hai service cần chạy đồng thời. **Chạy `apps/backend/` theo lệnh bên dưới để làm việc với UI.**

Hướng thống nhất đề xuất: tiếp tục monorepo `apps/web` + `apps/backend` theo baseline; D2 chọn dependency cần thiết từ scaffold của mình rồi hợp nhất trong PR riêng. Không copy cả hai `@SpringBootApplication` vào một app, không thêm JPA/mail/actuator chỉ vì scaffold đã có. Nếu đổi đường dẫn/toolchain, cập nhật cùng lúc commands, API proxy, CI và docs; giữ test auth xanh. D1/D2 chốt task D2-01 trước khi phát triển thêm nghiệp vụ.

## 3. Những gì đã làm và chưa làm

**Đã có:**

- Storefront xanh đậm theo tham chiếu Steam, logo GAVIX gốc, navigation/search/filter, vi/en, responsive, empty catalog thật.
- Login Google/GitHub có trạng thái provider bật/tắt; account profile, locale, phương thức đăng nhập, logout.
- Spring Security OAuth Authorization Code + PKCE; Google OIDC; GitHub `read:user user:email`; identity theo `(provider, subject)`, không gộp tài khoản theo email.
- Session JDBC, CSRF, cookie HttpOnly/SameSite, private responses no-store, profile validation/ownership/If-Match, Flyway V1/V2.
- Studio ba bước: metadata → chọn ZIP → preview và export JSON. Ảnh/ZIP nằm trên thiết bị, không gửi backend.

**Chưa có:** OAuth credentials thật, account linking, PostgreSQL E2E, game CRUD/catalog API, lưu draft server, upload R2, quét malware, kiểm duyệt/phát hành/chơi game, review/follow/library persistence, admin, CI/CD production, launcher/payment. Không bật tính năng giả để che các phần chưa có.

## 4. Chạy local không cần OAuth hoặc Docker

Toolchain đã kiểm chứng: Node 24.18, pnpm 11.25.0, JDK 21.0.11; Maven Wrapper của `apps/backend` pin 3.9.16. Manifest yêu cầu Node ≥22.9, Java target 17. Dùng phiên bản đã kiểm chứng nếu mới onboarding.

Terminal frontend, từ root repository:

```sh
pnpm install --ignore-scripts --frozen-lockfile
pnpm dev
```

Terminal backend, PowerShell:

```powershell
cd apps/backend
./mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=local' '-Dspring-boot.run.jvmArguments=-Xmx384m'
```

Linux/macOS, từ root:

```sh
cd apps/backend
sh ./mvnw spring-boot:run -Dspring-boot.run.profiles=local -Dspring-boot.run.jvmArguments=-Xmx384m
```

Mở `http://127.0.0.1:3000/vi` hoặc `/en`; backend `127.0.0.1:8080`. Dùng nhất quán 127.0.0.1, không trộn với localhost. Next proxy `/api`, `/oauth2`, `/login/oauth2` cùng origin. Nếu cổng bận, dừng process của chính dự án; không kill Java/Node của ứng dụng khác.

Profile `local` dùng H2 file tại `apps/backend/.local/` và cookie không Secure để chạy HTTP loopback. Profile mặc định dùng PostgreSQL + cookie Secure. Không deploy profile local công khai. Dừng hai terminal bằng Ctrl+C.

## 5. Cấu hình OAuth và PostgreSQL

Google/GitHub **chưa có app credentials**, đã được chủ dự án xác nhận. Provider thiếu ID hoặc secret trả `enabled:false`; UI sắp mở là hành vi đúng. Không có nút login giả hoặc user seed để vào tài khoản.

Backend chỉ đọc environment của process; `apps/backend/.env.example` là mẫu, Spring không tự load `.env`. Frontend có thể đọc `apps/web/.env.local`; chỉ đặt API internal URL ở đây, **không đặt client secret vào `NEXT_PUBLIC_*`**.

| Biến | Mục đích |
|---|---|
| `GAVIX_PUBLIC_ORIGIN` | Local `http://127.0.0.1:3000`, production HTTPS origin, không slash cuối |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Web OAuth app |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | GitHub OAuth app |
| `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD` | PostgreSQL khi không dùng profile local |
| `GAVIX_API_INTERNAL_URL` | Next → Spring, mặc định `http://127.0.0.1:8080` |

Callback local chính xác:

```text
http://127.0.0.1:3000/login/oauth2/code/google
http://127.0.0.1:3000/login/oauth2/code/github
```

Hướng dẫn từng provider, HTTP contract, cookie và giới hạn: [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md). Không gửi secret qua issue/PR/chat; không commit `.env`, database `.local/`, token hoặc dữ liệu production.

## 6. Điểm tích hợp frontend/backend

- API hiện thực: [OpenAPI](../packages/api-contract/openapi.yaml). [API.md](API.md) là baseline rộng hơn; account slice mới có ưu tiên với các mục auth/password cũ.
- `apps/web/src/lib/api.ts`: typed fetch cùng origin; unsafe method lấy CSRF; PATCH profile gửi If-Match. Chưa có generated client package.
- `apps/web/src/components/auth-provider.tsx`: session view trong React; không lưu credential localStorage.
- `apps/backend/src/main/java/com/gavix/account/`: account DTO/service/controller/errors.
- `apps/backend/src/main/java/com/gavix/security/`: provider config, login/logout, return path allowlist và success handler.
- `apps/backend/src/main/resources/db/migration/`: V1 identity và V2 session JDBC. V1/V2 đã được dùng local; thêm migration mới khi đổi schema dùng chung, không sửa checksum cũ tùy tiện.
- Backend không lấy user ID/role từ body; user sở hữu request lấy từ principal. Không auto-link email, không persist provider access/refresh token, không bỏ CSRF.
- Studio hiện không gọi upload API. Trước khi nối API, D2 gửi contract/state/error để D1 tích hợp; không gửi ZIP qua Next/Spring/VPS.

## 7. Task đề xuất để D2 nhận tiếp

Các dòng sau là phân công tiếp theo, **không tự động coi đã thực hiện**. D1 giữ frontend/UX/i18n; D2 giữ backend/storage/infra. Dependency chặn nghiệm thu, có thể chuẩn bị tài liệu/test độc lập trước.

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| D2-01 | D2 (`nkhanh23`) | Nhánh bàn giao | PR thống nhất `backend/` với `apps/backend/`, Java/Maven/dependency; ghi ADR nếu đổi | Một backend runtime được chốt; không mất công việc hai bên; test auth và commands chạy đúng | TODO |
| D2-02 | D2 | D2-01 | PostgreSQL integration + cấu hình dev tái lập | Migration sạch, session serialize/restart/logout, unique/optimistic-lock/concurrent identity đúng trên PostgreSQL; không dùng H2 làm bằng chứng thay thế | TODO |
| D2-03 | D2 | Chủ dự án cấp OAuth apps | Cấu hình và báo cáo Google/GitHub E2E staging | Consent/deny, state/nonce/PKCE, callback replay/expiry, session ID rotation, verified identity và logout; không leak token | BLOCKED — chưa có credentials |
| D2-04 | D2 | D2-01; D1 review contract | Game draft/catalog contracts + schema/service theo baseline | Owner check, pagination/validation/state/error rõ; D1 biết request/response trước khi nối UI; chưa auto-publish | TODO |
| D2-05 | D2 | D2-04, R2 và các spike P0 | Direct upload + quarantine/scan job | Private storage, quota, ZIP bounds/path traversal, scan error fail closed, không chạy uploaded code, không proxy bytes qua VPS | TODO |
| D2-06 | D2 | D2-05, game domain riêng | Moderation/release/gateway | Chỉ bản duyệt được chơi; origin riêng; revoke trước cache; iframe sandbox đúng browser compatibility gate | TODO |
| D2-07 | D2 | D2-01, thống nhất command | CI build/test/contract và security gate | Web checks + backend tests trên head PR; không cần secrets production; workflow không tự deploy | TODO |
| D1-01 | D1 | D2-04 | Studio draft/save + catalog dùng API thật | Loading/error/permission/stale states đúng contract; vi/en, không fake success | TODO |

Chi tiết toàn MVP: [TASKS.md](TASKS.md), [ROADMAP.md](ROADMAP.md), [SECURITY.md](SECURITY.md). Không triển khai payment/launcher trong MVP.

## 8. Kiểm tra trước PR và bằng chứng đã có

Từ root:

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Từ `apps/backend`:

```powershell
./mvnw.cmd test
```

Linux/macOS: `sh ./mvnw test`. Kết quả slice trước bàn giao: 2 frontend tests, 13 backend tests; lint/typecheck/build pass; Edge Chromium desktop/mobile guest flows và account fixture flows đã kiểm tra. Chi tiết giới hạn trong [ACCOUNT_UI_REVIEW.md](ACCOUNT_UI_REVIEW.md).

Đã chạy lại lint, typecheck, 2 frontend tests, production build và 13 backend tests sau khi đồng bộ `c99777f` trong lượt push GitHub ngày 12/11/2026: tất cả pass. Đã kiểm link Markdown và xác minh nội dung `backend/`, `frontend/` giống nguyên vẹn `origin/main` tại thời điểm bàn giao. Ảnh chụp trong báo cáo là artifact local ở `outputs/`, không có trong clone GitHub; chạy UI để xem trực tiếp.

Scaffold `backend/` của D2 là app độc lập; các kết quả trên **chỉ áp dụng `apps/backend/`**. Live OAuth, PostgreSQL, Firefox/WebKit, điện thoại thật, pentest và load test chưa được xác nhận. Hiện chưa có `pnpm contracts:check`, `pnpm test:e2e`, Docker compose hoặc GitHub Actions workflow; đừng chạy command dự kiến trong baseline như thể đã tồn tại.

## 9. Quy tắc phối hợp để tránh conflict

1. Nhận một task, tạo nhánh riêng, ghi owner/dependency/status trong TASKS hoặc handoff. PR nêu việc thay đổi và test thực chạy.
2. D1 sửa `apps/web`; D2 sửa backend/migration/infra. Cùng thay contract thì review và merge contract trước. Nhánh mới từ main sau khi PR bàn giao merge; không tiếp tục push trực tiếp main cho tính năng mới.
3. Migration number, root manifest và lockfile cần hẹn lượt sửa. Không giải conflict lockfile bằng chọn tất cả ours/theirs. Không sửa generated/client tương lai bằng tay.
4. Fetch trước khi bắt đầu và trước PR. Giữ commit scaffold `c99777f`; nếu hợp nhất đường dẫn thì làm PR rõ ràng, không xóa âm thầm.
5. Không force-push main, không commit secret/build/local DB. Repository giữ private. Push source lên GitHub là bàn giao code; chạy website production cần hạ tầng và yêu cầu triển khai riêng.

## 10. Đọc theo thứ tự

1. File bàn giao này và [README root](../README.md).
2. [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), [OpenAPI](../packages/api-contract/openapi.yaml), [ACCOUNT_UI_REVIEW.md](ACCOUNT_UI_REVIEW.md).
3. [ARCHITECTURE.md](ARCHITECTURE.md), [DATABASE.md](DATABASE.md), [SECURITY.md](SECURITY.md), [DECISIONS.md](DECISIONS.md).
4. [TASKS.md](TASKS.md), [ROADMAP.md](ROADMAP.md), [AGENTS.md](AGENTS.md) và [quy tắc root](../AGENTS.md).
