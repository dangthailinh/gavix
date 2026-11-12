# GAVIX Docker — Ngữ cảnh dành cho AI và developer

Cập nhật ngày **12/11/2026**, sau khi tích hợp `origin/main` tại `fd9626b`. Đây là Docker **local**, không phải staging/production. Không push/deploy nếu người dùng chưa yêu cầu. Chủ dự án đã yêu cầu push bản tích hợp lên `main` sau khi hoàn tất kiểm chứng local; chưa có yêu cầu deploy.

## 1. Source chuẩn và tài liệu cần đọc

- Backend duy nhất: `apps/backend/`, Java 21, Spring Boot 4.1.2, PostgreSQL/Flyway/Session JDBC. Không còn source ở `backend/` cũ; không tạo lại runtime thứ hai.
- Frontend: `apps/web/`, Next.js standalone. Placeholder `frontend/` cũ đã được bỏ. Một OpenAPI tại `packages/api-contract/openapi.yaml`.
- Đọc [setup](../docs/ACCOUNT_SETUP.md), [migration](../docs/MIGRATIONS.md), [handoff nhóm](../docs/HANDOFF_TEAM_3.md), [hướng dẫn Docker](../docs/DOCKER.md) trước khi sửa.
- PostgreSQL dev/test được pin 18.6 cùng digest; Node container được ghim 24.18.0, pnpm 11.25.0. Không tự sửa migration đã áp dụng hoặc bật password/OAuth để giả lập đăng nhập.

## 2. File và entry point

| File | Trách nhiệm |
|---|---|
| [compose.yaml](../compose.yaml) | Entry point đầy đủ; include ba file dưới theo thứ tự |
| [compose/dev.yaml](compose/dev.yaml) | PostgreSQL + Mailpit cho IDE, CI và stack |
| [compose/stack.yaml](compose/stack.yaml) | `api`, `web`, `proxy`; chạy cùng dev.yaml |
| [compose/services.yaml](compose/services.yaml) | S3 fixture + scanner tùy chọn; root Compose include, CI account không cần |
| [compose/test.yaml](compose/test.yaml) | Maven tests với PostgreSQL tmpfs độc lập |
| [apps/backend/Dockerfile](../apps/backend/Dockerfile) | Build source qua stages dependencies → test → package → runtime; không cần jar trên host |
| [apps/web/Dockerfile](../apps/web/Dockerfile) | Install/build trong Linux; copy Next standalone, chạy user node |
| [proxy/nginx.conf](proxy/nginx.conf) | Route UI/API/OAuth cùng origin, rate limit, health, chặn actuator và log không query |
| [postgres/init-app.sh](postgres/init-app.sh) | Tạo app role không phải superuser chỉ khi volume mới |
| [scanner/clamd.conf](scanner/clamd.conf), [scanner/freshclam.conf](scanner/freshclam.conf) | Tách scan không mạng khỏi updater có egress |
| [scripts/smoke.py](scripts/smoke.py) | HTTP, SMTP, S3, scanner; fixture ghi dữ liệu chỉ khi chọn rõ |

Đường dẫn trong các Compose con tính từ `infra/compose/`; root `include` giữ quy tắc này. Từ root có thể dùng `docker compose --env-file .env -f infra/compose/dev.yaml -f infra/compose/stack.yaml ...` cho riêng platform. Không thêm `--project-directory .` vì sẽ làm lệch build/mount paths.

## 3. Topology và bảo vệ

```text
Browser -> proxy:8080 -> web:3000
                    -> api:8080 -> postgres:5432
                                -> mailpit:1025
S3 client -> s3:8333 (fixture độc lập, chưa có backend adapter)
scanner-update -> definitions volume <- scanner (network_mode: none)
```

PostgreSQL/Mailpit healthy → API healthy; web healthy + API healthy → proxy. API/web không publish port. Proxy chỉ tin và chuẩn hóa forwarding từ client; API chỉ tin proxy `172.30.73.10` trên network `platform` (`172.30.73.0/24`). Đổi subnet phải đổi cả IP và regex trust, rồi kiểm lại spoof/rate-limit tests. Không tin mọi IP hoặc chuyển sang dùng XFF không kiểm soát.

Proxy/API/web chạy non-root, root filesystem chỉ đọc, tmpfs `/tmp`, drop capabilities và `no-new-privileges`. Proxy nhận body tối đa 1 MiB, trả `/healthz` tổng quát, chặn `/actuator*`, không log query/cookie/token OAuth. Docker healthcheck không thay live OAuth hoặc kiểm tra browser.

Scanner nằm trong profile `scanner`, chạy Unix socket, không mạng/DB secret/Docker socket/port host; giới hạn CPU/PID/RAM. Updater có mạng và ghi definitions; scanner chỉ đọc. Engine healthy không có nghĩa pipeline ingestion đã có: còn adapter, definitions freshness ≤24h, hash, timeout và fail-closed khi lỗi.

## 4. Biến môi trường và dữ liệu

Compose đọc root `.env` đã gitignore. Spring Boot chạy từ IDE không tự đọc file này. Không in full `docker compose config` vào log: dùng `config --quiet` để tránh lộ secret.

| Biến | Quy tắc |
|---|---|
| `POSTGRES_PASSWORD` | Admin DB; fallback `GAVIX_DB_PASSWORD` cho CI ephemeral |
| `GAVIX_DB_PASSWORD` / `DATABASE_PASSWORD` | Password app; tên GAVIX ưu tiên, thiếu password thì DB init từ chối |
| `DATABASE_USERNAME`, `POSTGRES_DB` | Mặc định `gavix`; không đổi tùy tiện trên volume cũ |
| `GAVIX_DB_PORT` / `POSTGRES_PORT` | Ưu tiên tên GAVIX; mặc định 5433; `.env` cũ có thể dùng 55432 |
| `GAVIX_HTTP_PORT` / `HTTP_PORT` | Ưu tiên tên GAVIX; mặc định 8088; `.env` cũ có thể dùng 8080 |
| `GAVIX_PUBLIC_ORIGIN` / `APP_ORIGIN` | Origin chính xác gồm scheme/host/port, không `/` cuối; ưu tiên tên GAVIX |
| `GAVIX_PASSWORD_AUTH_ENABLED`, `MAIL_JOBS_ENABLED` | Mặc định false; chỉ bật rõ khi cần email/password fixtures |
| `GOOGLE_*`, `GITHUB_*` | Đủ client ID + secret mới bật provider; không cần để test |
| `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_PORT` | Chỉ full stack; S3 mặc định loopback 9000, không cấp root key cho API |
| `MAILPIT_PORT`, `SMTP_PORT` | Loopback 8025/1025 |
| `COMPOSE_PROJECT_NAME` | Mặc định gavix; kiểm project trước thao tác dữ liệu; dùng `-p` để cô lập test |

Local HTTP dùng cookie `gavix-local-session`, Secure=false. Không dùng cấu hình này cho public deployment. Không trộn localhost và 127.0.0.1 trong cùng flow. OAuth callback: `<origin>/login/oauth2/code/{google|github}`.

Volumes: `postgres-data` mount `/var/lib/postgresql`, `mail-data` lưu email, `s3-data` lưu object, `clamav-data` lưu definitions. Không `down -v`, prune hoặc reset DB để sửa password. Init chỉ chạy khi volume rỗng; đổi `.env` không rotate password DB đã tồn tại. App role không có SUPERUSER/CREATEDB/CREATEROLE.

**Nâng cấp từ nhánh Docker cũ:** phải backup/restore thử theo [MIGRATIONS.md](../docs/MIGRATIONS.md), dừng writer `backend` cũ trước khi chạy `api` mới. Migration chung sẽ thu hồi sessions cũ. Không cho cả hai runtime ghi cùng DB. DB V1/V2 cần `legacy-ui` ở mọi lần khởi động; full stack mặc định phục vụ DB mới hoặc lịch sử timestamp của nhánh auth. Lượt merge source không tự nâng cấp volume dev đang chạy.

S3 dùng path-style, region us-east-1; năm bucket private: gavix-quarantine, gavix-artifacts, gavix-media, gavix-distribution-control, gavix-backup. Presigned URL phải ký hostname browser truy cập được. Fixture không chứng minh semantics Cloudflare R2.

## 5. Lệnh chuẩn

Từ root, copy `.env.example` chỉ khi `.env` chưa có rồi đặt secret local. Docker Linux containers và Compose 2.20+; build frontend/backend đều trong container.

```sh
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 240
docker compose ps
docker compose logs --tail=100 api web proxy
docker compose --profile scanner up -d --wait --wait-timeout 300 scanner
docker compose --profile scanner run --rm scanner-update
docker compose restart scanner
docker compose --profile scanner down
```

Rebuild sau đổi source, restart không cập nhật image. Dừng API/proxy khi IDE cần port 8080. Không xóa volume khi chỉ muốn dừng.

## 6. Kiểm thử và bằng chứng

```sh
docker compose -p gavix-test -f infra/compose/test.yaml config --quiet
docker compose -p gavix-test -f infra/compose/test.yaml up --build --abort-on-container-exit --exit-code-from backend-test
docker compose -p gavix-test -f infra/compose/test.yaml down
node scripts/smoke-stack.mjs
python infra/scripts/smoke.py
```

Luôn dùng `-p gavix-test` vì root `.env` có thể đổi project. DB `gavix_auth_test` trên tmpfs, không publish; runner không có Docker socket. Suite có TRUNCATE nên không dùng DB dev/production; suffix `_test` là kiểm tra bổ sung, không thay isolation.

Node smoke mặc định port 8088; đặt `GAVIX_SMOKE_ORIGIN` đúng origin nếu khác. Python smoke đọc `.env`; `--write-fixtures` yêu cầu bật cả password và mail flags, tạo account/email synthetic, xóa object probe sau test. `--scanner` cần engine đã chạy. Không tắt security để test xanh.

`package` stage dùng skipTests; build image không có nghĩa tests PASS. Chạy contracts/lint/typecheck/test/build khi source mới từ main thay đổi. Bằng chứng mới ở [merge-main.md](../docs/verification/merge-main.md); [docker-local.md](../docs/verification/docker-local.md) chỉ là lịch sử của backend cũ.

Chưa có live OAuth credentials, production TLS/domain, R2/game gateway/ingestion, backup ngoài host hoặc nghiệm thu P5. CI có trong main nhưng không tự deploy. Đừng suy quyền push/deploy từ merge local hoặc test thành công.
