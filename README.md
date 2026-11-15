# GAVIX

Nền tảng khám phá, sáng tạo và chia sẻ game. **Next.js 16.4.6 / React 19.3.1 / TypeScript**, **Spring Boot 4.1.2 / Java 21**, **PostgreSQL 18.6**, JDBC/Flyway và server session. Giữ Modular Monolith; chưa cần Redis.

Có UI vi/en, tài khoản OAuth/email + Turnstile, profile, Creator Studio, library PostgreSQL, review/comment/follow và báo cáo kiểm duyệt. Drive giữ ZIP; HTML5 chạy qua gateway origin riêng sau quét/duyệt. Provider và storage mặc định tắt khi chưa cấu hình. Chưa deploy production; nghiệm thu cách ly theo [runbook](docs/HTML5_COMMUNITY_SETUP.md).

**Bổ sung Drive beta:** [cấu hình Google Drive và game tải về](docs/DRIVE_STORAGE.md), [thay đổi/kiểm thử/task bàn giao](docs/CHANGES_DRIVE_2026-11-12.md). Có code upload → scan → review → download, mặc định tắt đến khi cấu hình Drive/scanner. Chưa có credentials và chưa nghiệm thu Drive thật; R2 để sau; HTML5 gateway đã có trong slice tích hợp.

## Mã nguồn frontend và backend

| Phần | Mở mã nguồn | Nội dung |
|---|---|---|
| **Frontend (FE)** | **[apps/web](apps/web/)** | Next.js, giao diện vi/en, tài khoản, storefront, thư viện và Creator Studio |
| **Backend (BE)** | **[apps/backend](apps/backend/)** | Spring Boot, API, OAuth, session, PostgreSQL migrations và tests |
| API contract | [packages/api-contract](packages/api-contract/) | OpenAPI và TypeScript types dùng chung |
| Hạ tầng | [infra](infra/) | Docker Compose và Nginx |

Đây là monorepo: FE nằm tại `apps/web`, BE nằm tại `apps/backend`. Hai thư mục gốc `frontend/` và `backend/` của scaffold cũ đã được bỏ để tránh nhầm. Clone nhánh `main` là có cả FE và BE; không cần checkout nhánh riêng để tìm frontend. [Hướng dẫn riêng cho FE](apps/web/README.md).

## Nhóm 3 người

- D1 `dangthailinh`: frontend/UX/i18n và sản phẩm.
- D2 `nkhanh23`: backend/domain/database.
- D3 `tranvinhmanhhung`: kiểm thử/CI/hạ tầng.

Đọc **[bàn giao nhóm](docs/HANDOFF_TEAM_3.md)**, **[thay đổi ngày 12/11](docs/CHANGES_2026-11-12.md)**, [setup](docs/ACCOUNT_SETUP.md), [migration](docs/MIGRATIONS.md), [quy tắc](docs/AGENTS.md), [roadmap](docs/ROADMAP.md), [backlog](docs/TASKS.md), [kiến trúc](docs/ARCHITECTURE.md).

## Chạy local

Demo HTML5 Y8: mở `/vi/demo/html5` hoặc `/en/demo/html5` sau khi chạy frontend. Ba game mẫu dùng iframe chính thức từ danh mục publisher Y8; không cần Drive/R2 và không ghi database. Xem [hướng dẫn, giới hạn và nghiệm thu](docs/Y8_HTML5_DEMO.md).

Node **24.18.0** theo `.node-version`, pnpm **11.25.0**, JDK **21**, Docker cho PostgreSQL/Testcontainers. Maven Wrapper **3.9.16**. Spring Boot không tự đọc `.env`; backend nhận biến môi trường shell/IDE.

```bash
git clone https://github.com/dangthailinh/gavix.git
cd gavix
pnpm install --frozen-lockfile --ignore-scripts
```

Copy `.env.example` thành `.env`, đặt password local riêng:

```bash
docker compose --env-file .env -f infra/compose/dev.yaml up -d postgres
```

Database bind loopback port **5433**. Trong terminal backend đặt `DATABASE_PASSWORD` đúng password đã chọn, xem [ví dụ PowerShell](docs/ACCOUNT_SETUP.md), rồi:

```powershell
cd apps/backend
./mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=local'
```

Terminal root khác chạy `pnpm dev`; mở `http://127.0.0.1:3000/vi`. Backend ở loopback 8080. Local dùng PostgreSQL, không còn H2. DB cũ phải chọn đúng lịch sử [migration](docs/MIGRATIONS.md); không tự xóa `.local/` hoặc DB đồng đội.

## Kiểm tra trước PR

```bash
pnpm contracts:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --prod --audit-level high
```

Trong `apps/backend`: `./mvnw verify` (Windows `./mvnw.cmd verify`). Testcontainers tự tạo PostgreSQL riêng; không cần OAuth thật. Không trỏ `TEST_DATABASE_URL` vào DB phát triển chung.

Đổi OpenAPI → `pnpm contracts:generate` → review types. CI kiểm contract drift, FE, PostgreSQL tests, build và container smoke. Không có workflow tự deploy production.

Sau khi build jar và FE ở trên, có thể chạy stack container local:

```bash
docker compose --env-file .env -f infra/compose/dev.yaml -f infra/compose/stack.yaml up --build -d
node scripts/smoke-stack.mjs
```

Mở `http://127.0.0.1:8088/vi`. Đây là integration local, chưa có TLS/domain production. API đi qua proxy chuẩn hóa forwarded headers. GitHub/CI không thay thế live OAuth, restore drill và các game security gates.

## Docker đầy đủ sau merge local

Root `docker compose up -d --build --wait` build cả API/web từ source, thêm Mailpit và S3 fixture; ClamAV nằm trong profile `scanner`. Xem [DOCKER.md](docs/DOCKER.md) và [infra/README.md](infra/README.md) cho biến môi trường, nâng cấp DB cũ, isolation và lệnh test. Mẫu `.env` mới dùng HTTP 8088 và DB 5433; `.env` đã có được giữ nguyên, có thể vẫn dùng 8080/55432; tên biến GAVIX ở main được ưu tiên. Không cho backend cũ và API mới cùng ghi DB.

Đã merge `main` tại `fd9626b` vào `feat/docker-setup` và kiểm chứng ngày 12/11/2026. Sau bước merge local, chủ dự án yêu cầu push bản tích hợp lên `main`. [Bằng chứng kiểm tra](docs/verification/merge-main.md).


Email/mật khẩu + chống bot: xem [PASSWORD_AUTH_SETUP.md](docs/PASSWORD_AUTH_SETUP.md) và [thay đổi tài khoản](docs/CHANGES_ACCOUNT_2026-11-12.md). Google/GitHub vẫn được giữ; password tắt mặc định đến khi Turnstile/SMTP được cấu hình và nghiệm thu.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](docs/HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.
