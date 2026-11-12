# GAVIX — Chạy hệ thống bằng Docker

Compose dành cho **phát triển local** trên Linux containers. Dockerfile build Java 21 bằng Maven Wrapper của dự án; không cần cài Java, Maven hoặc Node trên host. Không có thao tác push/deploy hay tài nguyên cloud.

## Thành phần và phạm vi

| Service | Vai trò | Địa chỉ mặc định trên host |
|---|---|---|
| `proxy` | Nginx, JSON API + OAuth callback cùng origin, giới hạn body 1 MiB | `http://localhost:8080` |
| `backend` | Authentication API và mail job hiện có, Flyway + Session JDBC | Chỉ trong Docker, cổng 8080 |
| `postgres` | PostgreSQL 18.6; admin và app role riêng | `127.0.0.1:55432` |
| `mailpit` | SMTP test, hộp thư local lưu trên volume, không gửi mail ra ngoài | UI `http://localhost:8025`, SMTP `127.0.0.1:1025` |
| `s3` | SeaweedFS 4.53, S3-compatible fixture có authentication | `http://localhost:9000` |
| `scanner-update` | Profile `scanner`, cập nhật definitions một lần, có mạng | Không publish port |
| `scanner` | Profile `scanner`, ClamAV 1.5.4, Unix socket, không mạng | Không publish port |

Frontend hiện chỉ có `frontend/.gitkeep`. `/` trả `404 FRONTEND_NOT_IMPLEMENTED`, không phải lỗi khởi động. Dùng `/healthz` hoặc `/api/v1/auth/csrf` để kiểm tra. Chưa có ingestion orchestrator, extractor, S3 adapter trong backend hoặc Cloudflare game gateway; không chạy bản sao API rồi gọi đó là worker. Mail worker hiện chạy bên trong API.

S3 tự tạo năm bucket: `gavix-quarantine`, `gavix-artifacts`, `gavix-media`, `gavix-distribution-control`, `gavix-backup`. Các bucket cần credential, không public. Fixture không chứng minh đầy đủ semantics R2, CORS, gateway hay origin isolation trên cloud. R2 và Workers vẫn là dịch vụ cloud theo kiến trúc đã duyệt. Backend hiện không nhận S3 root credential.

## Khởi động

Cần Docker Engine/Desktop chạy Linux containers và Docker Compose **2.20+** (hỗ trợ `include`). Khuyến nghị ít nhất 6 GiB RAM cho Docker khi build/test; 8 GiB khi bật scanner cùng stack. Lần đầu cần mạng để tải image và Maven artifacts.

Chạy các lệnh từ root repository:

```powershell
# PowerShell; chỉ copy khi chưa có .env, không ghi đè cấu hình riêng.
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Sửa ba password/secret local trong .env trước khi chạy.
docker compose config --quiet
docker compose up -d --build --wait --wait-timeout 240
docker compose ps
```

Linux/macOS: dùng `test -f .env || cp .env.example .env`, sau đó chạy cùng các lệnh Docker. Root `.env` do Compose đọc; khác với `backend/.env.example` dành cho chạy Java từ shell/IDE. Không commit `.env`. Không dùng `docker compose config` không có `--quiet` để gửi log hỗ trợ vì output có thể chứa secret đã resolve.

Root `compose.yaml` include `infra/compose/dev.yaml` và đặt working directory của model ở root. Nếu gọi file con trực tiếp, phải dùng `docker compose --project-directory . -f infra/compose/dev.yaml ...` từ root.

Đổi `HTTP_PORT` thì phải đổi `APP_ORIGIN` tương ứng, ví dụ `HTTP_PORT=8088` và `APP_ORIGIN=http://localhost:8088`. Origin không có dấu `/` cuối. Không trộn `localhost` với `127.0.0.1` trong phiên auth. Chỉ local HTTP dùng `COOKIE_SECURE=false` trong Compose; cấu hình này không dùng cho production.

OAuth tùy chọn: điền đủ cặp `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` hoặc `GITHUB_CLIENT_ID`/`GITHUB_CLIENT_SECRET`. Callback đăng ký tại provider là `<APP_ORIGIN>/login/oauth2/code/{google|github}`. Thiếu cả cặp thì provider tắt, không cần credential production để chạy hệ thống. Consent với provider thật cần kiểm thử riêng.

## Phát triển và vận hành local

```sh
# Health và API public
curl http://localhost:8080/healthz
curl http://localhost:8080/api/v1/auth/csrf

# Log giới hạn, khởi động lại, rebuild sau sửa Java
docker compose logs --tail=100 backend proxy
docker compose restart backend
docker compose up -d --build --wait

# Chạy Java trong IDE: chỉ bật dependencies, dùng backend/.env.example
docker compose up -d --wait postgres mailpit s3

# Tắt hệ thống, giữ nguyên dữ liệu trong named volumes
docker compose --profile scanner down
```

IDE dùng JDBC `jdbc:postgresql://localhost:55432/gavix` và app credentials trong root `.env`. Nếu API IDE chạy `8080`, cần dừng `proxy` và `backend` trước để tránh trùng cổng. Không dùng `docker compose down -v` cho thao tác tắt thông thường: tùy chọn đó xóa dữ liệu local.

PostgreSQL init chỉ chạy trên volume mới. App role có quyền sở hữu DB/schema để chạy Flyway nhưng không có `SUPERUSER`, `CREATEDB`, `CREATEROLE`. Đổi password trong `.env` sau lần đầu không tự đổi password đã lưu trong PostgreSQL; phải rotate role bằng admin rồi cập nhật cấu hình. Không xóa volume để sửa lỗi đăng nhập nếu còn dữ liệu cần giữ.

S3 fixture dùng path-style, region `us-east-1`, access/secret từ `.env`. Endpoint trên host là `http://localhost:9000`; trong network `storage` là `http://s3:8333`. URL presigned phải ký bằng hostname browser truy cập được, không đổi hostname sau khi ký. Chỉ cổng S3 được publish; master/filer/admin của SeaweedFS không publish trên host.

Proxy bỏ header forwarding do client tự cung cấp. Backend hiện giữ `forward-headers-strategy: none`, nên hạn mức IP của các client qua proxy dùng chung peer IP. Chỉ chạy một API replica; khi chuẩn bị staging phải thiết kế trusted proxy và kiểm chứng IP trước khi mở traffic. `/actuator*` không expose qua proxy; `/healthz` chỉ trả trạng thái tổng quát.

## Scanner tùy chọn

```sh
docker compose --profile scanner up -d --wait --wait-timeout 300 scanner
docker compose --profile scanner ps -a
# Cập nhật definitions cho các phiên local tiếp theo rồi nạp lại scanner
docker compose --profile scanner run --rm scanner-update
docker compose restart scanner
```

Updater phải kết thúc thành công trước khi scanner khởi động. Hai container chỉ chia sẻ volume definitions: updater ghi, scanner đọc. Scanner non-root, filesystem chỉ đọc, drop capabilities, `no-new-privileges`, CPU/PID/RAM limit, `network_mode: none`; không có DB credential, Docker socket hoặc port trên host. Updater có egress riêng để dùng FreshClam, chưa có cơ chế egress allowlist của production.

Đây là engine fixture, chưa phải pipeline giải nén/upload/scan hoàn chỉnh. Job adapter trong tương lai phải kiểm definitions ≤24h, xử lý timeout/limit/error fail-closed và ràng buộc hash trước khi cho phép publish. Healthcheck của engine không chứng nhận các điều kiện nghiệp vụ này. Production vẫn cần scan host riêng theo SECURITY/OPERATIONS.

## Kiểm thử

```sh
# Project độc lập + DB gavix_auth_test trên tmpfs, không port và không Docker socket.
# Luôn chỉ rõ -p để root .env không đổi tên project test thành gavix.
docker compose -p gavix-test -f infra/compose/test.yaml up --build --abort-on-container-exit --exit-code-from backend-test
docker compose -p gavix-test -f infra/compose/test.yaml down

# Python 3.10+ standard library, không cần pip. Mặc định kiểm read-only.
python infra/scripts/smoke.py
# Thêm đăng ký -> mail SMTP thật -> verify -> login -> /me -> logout và S3 PUT/GET.
python infra/scripts/smoke.py --write-fixtures
# Chỉ thêm khi profile scanner đang chạy.
python infra/scripts/smoke.py --scanner
```

Suite Maven dùng app role không phải superuser và chạy migration trên PostgreSQL thật. Không mount database phát triển vào test. `--write-fixtures` giữ lại đúng một tài khoản synthetic `docker_*@example.test` và email mỗi lần chạy; object S3 được xóa trong `finally`. Chỉ chạy trên local, không dùng cho môi trường có dữ liệu production. Nhiều lần đăng ký liên tiếp có thể chạm rate limit hiện có; không tắt limiter để test.

Smoke kiểm health, anonymous access, CSRF/Origin, giới hạn body, Mailpit, bucket private, signed requests; `--scanner` kiểm stream sạch và EICAR chuẩn trong container. Test S3 conditional PUT local không thay spike R2 thật. Tình trạng runtime đã kiểm được ghi ở [báo cáo kiểm chứng](verification/docker-local.md).

## Backup và khôi phục PostgreSQL local

Named volume giữ dữ liệu khi recreate container nhưng không phải backup. Ví dụ tạo dump binary bên trong container rồi `docker cp`, tránh lỗi encoding khi redirect binary trong PowerShell:

```powershell
New-Item -ItemType Directory -Force outputs/backups | Out-Null
docker compose exec -T postgres sh -c 'pg_dump -U "$DATABASE_USERNAME" -d "$POSTGRES_DB" -Fc -f /tmp/gavix-local.dump'
$dbContainer = docker compose ps -q postgres
docker cp "${dbContainer}:/tmp/gavix-local.dump" outputs/backups/gavix-local.dump
```

Backup chứa dữ liệu tài khoản: giữ local trong thư mục `outputs/` đã gitignore. Dump trên là backup local chưa mã hóa/đưa ra ngoài host, không thay runbook production. Restore phải vào DB mới, tuyệt đối không ghi đè DB đang dùng để thử. Dùng `pg_restore --no-owner --no-privileges --exit-on-error` và chạy smoke trên đích mới trước khi đổi kết nối. Không rollback Flyway bằng sửa migration đã áp dụng.

## Image và giới hạn triển khai

Image bên ngoài khóa bằng `tag@sha256` trong Compose/Dockerfile; Maven lấy đúng version trong `pom.xml` và Wrapper. Runtime backend chạy UID 10001, chỉ có JRE + app, root filesystem read-only, `/tmp` có giới hạn. Rebuild sau khi nâng dependency/base image và chạy lại test trước khi thay digest.

Chưa có TLS/domain thật, cloud R2/Worker, frontend, ingestion, admin MFA perimeter, backup ngoài host, CI/CD hay security scan/P5. Không gọi Compose local là production-ready. Artifact backend có thể tái dùng cho staging khi các gate và cấu hình production đã được triển khai riêng.

Tham chiếu cấu hình: [Compose dependency health](https://docs.docker.com/compose/how-tos/startup-order/), [PostgreSQL 18 volume](https://hub.docker.com/_/postgres), [SeaweedFS mini](https://github.com/seaweedfs/seaweedfs/tree/4.53), [ClamAV Docker](https://docs.clamav.net/manual/Installing/Docker.html), [Mailpit health](https://mailpit.axllent.org/docs/integration/healthcheck/).
