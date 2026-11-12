# GAVIX Docker — Ngữ cảnh dành cho AI và developer

Tài liệu này giúp AI hiểu và sửa hạ tầng Docker đúng với mã nguồn hiện có. Đối chiếu cấu hình ngày **12/11/2026**. Đây là stack **phát triển local**, chưa phải triển khai staging/production.

## 1. Đọc trước khi làm việc

1. Đọc file này để nắm topology, các giới hạn và lệnh thường dùng.
2. Đọc [root compose.yaml](../compose.yaml), [dev.yaml](compose/dev.yaml), [test.yaml](compose/test.yaml) và [backend/Dockerfile](../backend/Dockerfile) trước khi sửa cấu hình. Đây là nguồn xác định hành vi thực thi; không lấy cấu hình cũ trong roadmap làm hiện trạng.
3. Xem [hướng dẫn Docker đầy đủ](../docs/DOCKER.md), [API/backend](../backend/README.md) và [bằng chứng kiểm thử](../docs/verification/docker-local.md) khi cần chi tiết.
4. Khi thay đổi trust boundary hoặc chuẩn bị môi trường thật, đối chiếu [ARCHITECTURE](../docs/ARCHITECTURE.md), [SECURITY](../docs/SECURITY.md) và [OPERATIONS](../docs/OPERATIONS.md).

Mọi lệnh bên dưới chạy từ **root repository**, hiện là `D:\GAVIX`, không chạy từ thư mục `infra/`. Giữ nguyên các thay đổi đang có trong working tree; không tự commit/push/deploy hoặc xóa dữ liệu.

## 2. Bản đồ file

| File | Trách nhiệm |
|---|---|
| [../compose.yaml](../compose.yaml) | Entry point; include dev model với `project_directory: .` |
| [compose/dev.yaml](compose/dev.yaml) | Service local, network, port, volume, healthcheck, resource limit, profile scanner |
| [compose/test.yaml](compose/test.yaml) | Project integration test độc lập, DB trên tmpfs |
| [proxy/nginx.conf](proxy/nginx.conf) | Route API/OAuth, health public, chặn actuator, giới hạn body và log |
| [postgres/init-app.sh](postgres/init-app.sh) | Tạo app role không phải superuser khi volume DB còn trống |
| [scanner/clamd.conf](scanner/clamd.conf) | Engine scan qua Unix socket và giới hạn xử lý |
| [scanner/freshclam.conf](scanner/freshclam.conf) | Cập nhật definitions bằng tiến trình riêng |
| [scripts/smoke.py](scripts/smoke.py) | Smoke HTTP/auth/SMTP/S3/ClamAV, chỉ dùng Python standard library |
| [../backend/Dockerfile](../backend/Dockerfile) | Build Java bằng Maven Wrapper; các stage `dependencies`, `test`, `package`, `runtime` |
| [../backend/.dockerignore](../backend/.dockerignore) | Allowlist build context, loại `.env` và artifact trên host |
| [../.env.example](../.env.example) | Mẫu biến cho Compose; secret thật nằm trong root `.env` đã gitignore |

Đường dẫn trong `dev.yaml` tính từ root do entry point thiết lập. Nếu gọi trực tiếp file con, dùng `docker compose --project-directory . -f infra/compose/dev.yaml ...`. Riêng `test.yaml` dùng đường dẫn tương đối theo chính thư mục `infra/compose/`; dùng đúng lệnh test ở mục 6.

## 3. Hệ thống thực sự chạy gì?

```text
Host/browser -> proxy:8080 -> backend:8080 -> postgres:5432
                                         -> mailpit:1025

Host/S3 client -> s3:8333   (fixture độc lập, chưa nối với backend)
scanner-update -> volume definitions <- scanner (không có network)
```

| Service | Vai trò hiện có | Host mặc định | Network |
|---|---|---|---|
| `proxy` | Nginx, cổng vào cùng origin | `127.0.0.1:8080` | `app` |
| `backend` | Spring Boot Authentication API, Session JDBC, Flyway, mail worker | Không publish; nội bộ `backend:8080` | `app`, `database`, `mail` |
| `postgres` | Database `gavix`; admin và app role riêng | `127.0.0.1:55432` → `5432` | `database` |
| `mailpit` | Nhận SMTP test, lưu và xem email | `127.0.0.1:8025` UI; `127.0.0.1:1025` SMTP | `mail` |
| `s3` | SeaweedFS S3-compatible fixture có authentication | `127.0.0.1:9000` → `8333` | `storage` |
| `scanner-update` | FreshClam chạy một lần; profile `scanner` | Không publish | `definitions`, có egress |
| `scanner` | ClamAV; profile `scanner` | Không publish; Unix socket `/tmp/clamd.sock` | `network_mode: none` |

Thứ tự phụ thuộc: `postgres` và `mailpit` healthy → `backend` healthy → `proxy`. S3 chạy độc lập. `scanner-update` phải exit 0 → `scanner` mới khởi động. Updater kết thúc thành công là trạng thái bình thường, không phải service bị crash.

Network local là các bridge riêng; khả năng truy cập từ host được giới hạn bằng binding `127.0.0.1`. Không tự đổi sang `0.0.0.0`. Kiểm chứng trước đây trên Docker Engine 29 cho thấy service chỉ gắn network `internal` không publish được cổng trên host; phải kiểm tra runtime nếu sửa lại phần này.

**Chưa có:** frontend thật, ingestion orchestrator, extractor, backend S3 adapter, game gateway Cloudflare. `/` trả `404 FRONTEND_NOT_IMPLEMENTED` đúng thiết kế hiện tại. Không thêm container giả hoặc chạy API thứ hai để tuyên bố đã có frontend/worker. Redis, Kafka và Kubernetes không thuộc stack đã chọn.

## 4. Cấu hình và dữ liệu cần giữ

- Compose đọc root `.env`; Spring Boot chạy trực tiếp trong IDE không tự đọc `.env`. Mẫu [backend/.env.example](../backend/.env.example) phục vụ cách chạy Java trực tiếp, khác mẫu ở root.
- Root `.env` chứa password admin DB, app DB và S3 local. Không đưa giá trị thật vào Git, báo cáo hoặc output tool. Dùng `docker compose config --quiet` khi chỉ cần validate; output cấu hình đầy đủ có thể chứa secret đã resolve.
- `HTTP_PORT` và `APP_ORIGIN` phải khớp. Ví dụ port `8088` cần origin `http://localhost:8088`, không có `/` cuối. Giữ cùng hostname trong luồng auth. `COOKIE_SECURE=false` chỉ phục vụ HTTP local.
- Backend dùng hostname service `postgres` và `mailpit`, không dùng `localhost` để gọi container khác. IDE trên host dùng DB port `55432` mặc định.
- OAuth chỉ bật khi có đủ cặp client ID/secret của provider. Callback là `<APP_ORIGIN>/login/oauth2/code/{google|github}`. Không cần credential thật để chạy stack hoặc suite test.
- Project mặc định là `gavix`, có thể đổi bằng `COMPOSE_PROJECT_NAME`. Volume thường mang prefix `<project>_`; không hardcode container ID hoặc thao tác volume của project khác.

| Named volume | Mount | Nội dung |
|---|---|---|
| `postgres-data` | `/var/lib/postgresql` | Dữ liệu PostgreSQL 18; không đổi sang mount legacy `/var/lib/postgresql/data` |
| `mail-data` | `/data` của Mailpit | Email test |
| `s3-data` | `/data` của SeaweedFS | Object và metadata fixture |
| `clamav-data` | `/var/lib/clamav` | Definitions; updater ghi, scanner chỉ đọc |

`init-app.sh` chỉ chạy khi volume DB mới. App role sở hữu DB/schema để Flyway tạo bảng nhưng không có `SUPERUSER`, `CREATEDB`, `CREATEROLE`. Đổi password trong `.env` không tự rotate role trên volume cũ. Không xóa volume để chữa lỗi authentication; xử lý role/config và giữ dữ liệu.

S3 dùng path-style, region `us-east-1`, endpoint host `http://localhost:9000` hoặc nội bộ `http://s3:8333` trên network `storage`. Năm bucket private tự tạo: `gavix-quarantine`, `gavix-artifacts`, `gavix-media`, `gavix-distribution-control`, `gavix-backup`. Presigned URL phải ký cho hostname client truy cập được. Fixture này không thay kiểm chứng R2 thật.

## 5. Lệnh vận hành local

Yêu cầu Docker Linux containers, Compose 2.20+; Python 3.10+ khi chạy smoke. Java/Maven được build trong container. Khuyến nghị Docker có 6 GiB RAM khi build/test, 8 GiB nếu bật scanner cùng stack; đây không phải giới hạn tối thiểu đã benchmark.

```powershell
# Chỉ tạo mẫu khi chưa có .env; sau đó đặt password local phù hợp.
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 240
docker compose ps
docker compose logs --tail=100 backend proxy

# Rebuild sau khi sửa Java; restart đơn thuần không cập nhật source trong image.
docker compose up -d --build --wait backend proxy

# Dependencies cho IDE; dừng API/proxy container nếu IDE cần dùng cổng 8080.
docker compose stop backend proxy
docker compose up -d --wait postgres mailpit s3

# Scanner tùy chọn.
docker compose --profile scanner up -d --wait --wait-timeout 300 scanner
docker compose --profile scanner run --rm scanner-update
# Chỉ restart scanner nếu bước cập nhật bên trên thành công.
docker compose restart scanner
docker compose stop scanner

# Tắt các service, giữ named volumes.
docker compose --profile scanner down
```

Linux/macOS dùng `test -f .env || cp .env.example .env` cho bước tạo mẫu; các lệnh Compose giống nhau. Không dùng `down -v`, `docker volume prune` hoặc reset Docker khi chưa có yêu cầu rõ cho việc xóa dữ liệu.

API health: `http://localhost:8080/healthz`; CSRF: `http://localhost:8080/api/v1/auth/csrf`; hộp thư: `http://localhost:8025`. Lấy container ID bằng `docker compose ps -q <service>` khi cần `docker cp`. Hướng dẫn backup/restore local nằm trong [DOCKER.md](../docs/DOCKER.md); tạo dump binary trong container rồi `docker cp`, không redirect dump binary bằng PowerShell cũ. Restore thử vào DB mới, không ghi đè DB đang dùng.

## 6. Kiểm thử sau thay đổi

```sh
# Validate model mà không in secret.
docker compose --profile scanner config --quiet
docker compose -p gavix-test -f infra/compose/test.yaml config --quiet

# Integration suite: project và database riêng, không cần Docker socket trong test runner.
docker compose -p gavix-test -f infra/compose/test.yaml up --build --abort-on-container-exit --exit-code-from backend-test
# Ghi nhận exit code của lệnh test trước khi cleanup.
docker compose -p gavix-test -f infra/compose/test.yaml down

# Stack mặc định phải đang healthy.
python infra/scripts/smoke.py
python infra/scripts/smoke.py --write-fixtures
# Cần bật scanner trước; lệnh này kiểm cả stack mặc định và scanner.
python infra/scripts/smoke.py --scanner
```

Luôn chỉ rõ `-p gavix-test`: root `.env` có thể override tên project của file test. Database `gavix_auth_test` dùng tmpfs và không publish port. Suite truncate các bảng auth; không trỏ `TEST_DATABASE_URL` vào DB development/production. Helper còn bắt buộc tên DB kết thúc `_test`.

Smoke mặc định không tạo tài khoản hay object S3; vẫn gửi HTTP kiểm tra CSRF/Origin/body limit và có thể tạo session CSRF. `--write-fixtures` tạo một tài khoản/email synthetic `docker_*@example.test`, giữ chúng trong dữ liệu local và xóa object probe S3. Chạy lặp có thể chạm rate limit; không tắt limiter để làm test xanh. `--scanner` gửi mẫu sạch và EICAR vào engine qua stdin, không lưu file mẫu lên host.

Dockerfile stage `package` dùng `-DskipTests`; build image thành công **không có nghĩa integration tests đã chạy**. Chọn kiểm tra theo thay đổi: chỉ sửa tài liệu thì kiểm link/nội dung; đổi Compose/image/auth routing thì kiểm runtime phù hợp; đổi DB/volume thì kiểm persistence và restore ở đích cô lập.

Đợt kiểm chứng ngày 12/11/2026 ghi nhận 21 integration tests, 24 smoke checks có fixture và 14 smoke checks gồm scanner đều PASS; persistence và restore cũng PASS. Đây là **bằng chứng lịch sử**, không phải kết quả tự động của phiên làm việc mới. Đọc [báo cáo gốc](../docs/verification/docker-local.md) và kiểm tra `docker compose ps` để biết trạng thái hiện tại.

## 7. Giới hạn và cách chẩn đoán

| Hiện tượng | Kiểm tra/hướng xử lý |
|---|---|
| Trang `/` trả 404 | Frontend chưa có; kiểm `/healthz` và API trước |
| Lỗi không kết nối Docker daemon | Kiểm engine/context và Docker Desktop; không sửa app để chữa daemon |
| `password authentication failed` sau sửa `.env` | Volume cũ vẫn giữ password cũ; đối chiếu role/config, không xóa volume |
| Host không vào được DB/Mailpit/S3 | Kiểm binding localhost, port xung đột và network; không mở public để chữa lỗi |
| `403` khi POST auth | Kiểm cookie, CSRF, `Origin` đúng `APP_ORIGIN`; không tắt CSRF/CORS protection |
| Nhiều request bị `429` qua proxy | Backend chưa trust forwarded headers, các client qua proxy chung peer IP; chỉ chạy một API replica |
| Scanner không start hoặc unhealthy | Kiểm exit/log updater, definitions, RAM và healthcheck; không coi lỗi scan là CLEAN |
| Thay source nhưng hành vi không đổi | Backend không bind mount source; rebuild image rồi recreate service |

Proxy chỉ nhận body tối đa 1 MiB, route `/api/`, OAuth authorization/callback; `/actuator*` bị chặn, `/healthz` chỉ lộ trạng thái tổng quát. Log không chứa OAuth query/cookie. Không stream game ZIP qua proxy/API để né kiến trúc upload trực tiếp.

Backend/proxy chạy non-root và read-only root filesystem. Scanner cũng non-root, read-only, drop capabilities, có resource limit, không network/DB credential/Docker socket. Giữ tách updater có egress và engine không mạng. Engine healthy không chứng nhận pipeline ingestion an toàn: adapter tương lai vẫn phải kiểm definitions ≤24h, hash, timeout/limit/error và fail-closed.

Image bên ngoài được pin `tag@sha256`; khi nâng image phải giữ cơ chế pin và kiểm thử tương thích. PostgreSQL image cần đồng bộ giữa dev, test Compose và [PostgresTestSupport](../backend/src/test/java/com/gavix/PostgresTestSupport.java). Không sửa migration đã áp dụng chỉ để container khởi động được.

Chưa có TLS/domain thật, admin MFA perimeter, R2/Workers thật, backup ngoài host hoặc CI/CD production. Không suy quyền deploy từ việc stack local chạy được. Khi sửa topology, port, biến môi trường, volume, profile hoặc quy trình test, cập nhật file này cùng hướng dẫn Docker liên quan và ghi rõ kiểm tra đã thực sự chạy.
