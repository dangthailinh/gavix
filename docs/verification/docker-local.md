# Kiểm chứng Docker local — 12/11/2026

Bằng chứng lịch sử trước merge main `4f1d515`, chỉ áp dụng backend cũ. Kết quả bản tích hợp ở [merge-main.md](merge-main.md). Trạng thái: **PASS cho Docker local tại thời điểm kiểm tra cũ**. Không phải nghiệm thu toàn bộ MVP hoặc cho phép deploy production. Kiểm tra trên working tree dựa trên commit `6004819`, chưa commit/push các thay đổi Docker.

## Môi trường

- Windows, Docker Desktop Linux engine 29.5.3, Compose 5.1.4; Docker được cấp khoảng 3,825 GiB RAM.
- Java trong image: Temurin 21.0.13; Spring Boot 4.1.2; PostgreSQL 18.6.
- SeaweedFS 4.53, Mailpit 1.33.1; Nginx theo digest trong Compose.
- ClamAV 1.5.4; FreshClam cập nhật thành công definitions 28180. Engine chạy không mạng, user `clamav`, read-only root, drop `ALL` capabilities.

## Kết quả thực thi

| Kiểm tra | Kết quả quan sát |
|---|---|
| `docker compose config --quiet`, profile scanner, test Compose | PASS; cả `.env.example` và `.env` local hợp lệ |
| Override `HTTP_PORT` + `APP_ORIGIN`, `COMPOSE_PROJECT_NAME` | PASS; model nhận đúng port/origin/project mới |
| `nginx -t` trong image thật với user 101, filesystem read-only | PASS |
| `docker compose up -d --build --wait --wait-timeout 240` | Exit 0; proxy, backend, postgres, mailpit, s3 đều healthy |
| Flyway trên volume mới | Hai migration `202611120001`, `202611120002` thành công |
| App DB role + authentication TCP | `gavix` đăng nhập được; SUPERUSER/CREATEDB/CREATEROLE đều false |
| Maven `verify` trong project `gavix-test` | **21 tests, 0 failures, 0 errors, 0 skipped**, BUILD SUCCESS, exit 0 |
| Phân bố integration suite | `BackendApplicationTests`: 17; `OAuthRoundTripTests`: 4 |
| `python infra/scripts/smoke.py --write-fixtures` | **24 checks PASS**, exit 0; một tài khoản/mail synthetic được giữ lại |
| `python infra/scripts/smoke.py --scanner` | **14 checks PASS**, exit 0; gồm clean stream và EICAR |
| Cổng trên host | TCP 55432 kết nối được; SMTP 1025 NOOP trả 250; HTTP API/Mailpit/S3 truy cập được |
| Boundaries thực tế qua `docker inspect` | Mọi port được publish chỉ ở 127.0.0.1; backend không publish port, UID 10001 và read-only; scanner network `none` |
| `up --force-recreate --no-build --wait` | Exit 0; giữ nguyên 1 user, 2 migrations, 1 email, nội dung S3 probe; probe đã được xóa |
| Backup + restore PostgreSQL | `pg_dump -Fc`, copy binary bằng `docker cp`, restore vào `gavix_restore_test` trên test service độc lập; exit 0, 1 user/1 role/2 migrations khớp |
| Python syntax, whitespace | `python -m py_compile infra/scripts/smoke.py`, `git diff --check` thành công |

Smoke auth đi qua Nginx và backend thật: CSRF → đăng ký → mail worker gửi SMTP tới Mailpit → đọc verification link qua API Mailpit → xác minh → đăng nhập → `/me` private/no-store → logout → `/me` trả 401. Kiểm tra âm gồm thiếu CSRF, sai Origin và request vượt 1 MiB. OAuth consent thật không nằm trong smoke; suite Maven dùng provider fixtures.

Smoke S3 xác nhận năm bucket tự tạo, request ký hợp lệ, PUT/GET round trip, anonymous bucket/object bị 403, overwrite với `If-None-Match: *` bị 412 và xóa object probe thành công. Đây chỉ là bằng chứng fixture local, không phải R2 cloud.

## Điều chỉnh sau kiểm thử

- Docker Engine 29 trên máy này không publish port của service chỉ gắn network `internal`. Đổi sang các bridge network riêng và giữ binding `127.0.0.1`; đã kiểm tra lại các cổng từ host.
- Spring Boot health trả cả `groups` và `status`. Smoke kiểm `status=UP` và không lộ `components`, không yêu cầu JSON chỉ có một field.
- Runtime Temurin đã có curl: bỏ bước apt không cần thiết; build thành công trên cấu hình cuối.
- Health PostgreSQL dùng TCP để không báo ready ở server Unix-socket tạm trong quá trình init.

## Artifacts và trạng thái bàn giao

Log/report local trong `outputs/docker-verification/` (đã gitignore): `maven.log`, `surefire-reports/`, `compose-up.log`, `recreate.log`, `scanner-up.log`, `smoke-scanner.log`. `gavix-local.dump` là dump chứa dữ liệu synthetic local, không commit hoặc dùng thay backup production.

Năm service mặc định đang chạy healthy. Scanner đã dừng sau khi kiểm chứng để tiết kiệm RAM; updater kết thúc exit 0; definitions được giữ trên named volume. Project test đã được dọn bằng `down`, không ảnh hưởng dữ liệu development. Root `.env` chứa password local được tạo ngẫu nhiên và bị Git bỏ qua.

## Giới hạn

Frontend, ingestion/extractor, S3 adapter backend và Cloudflare gateway chưa có mã nguồn. Chưa kiểm chứng R2/CORS/isolation thật, consent OAuth thật, TLS/admin MFA, security scan/SBOM, load/soak hoặc P5 production. Maven có warning 401 khi tìm prefix metadata ở repository được dependency khai báo; dependency resolution/build/tests vẫn hoàn tất thành công, không thêm credential cho các repository đó.

Hướng dẫn sử dụng và phạm vi: [DOCKER.md](../DOCKER.md).
