# Swagger UI — 12/11/2026

## Yêu cầu và thay đổi

Thêm giao diện đọc và thử API cho account backend trên nhánh `codex/swagger-ui`. Sau kiểm chứng local, chủ dự án yêu cầu merge và push lên `main`; không deploy production.

- Backend phục vụ Swagger UI 5.34.1 từ WebJar và `/v3/api-docs.yaml` từ contract chuẩn được Maven đóng gói. Không thêm springdoc hoặc bản OpenAPI độc lập.
- Bổ sung alias `/swagger-ui`, `/swagger-ui.html`, proxy Next.js và Nginx; Docker build nhận contract từ root repository.
- “Try it out” dùng cookie cùng origin; mỗi mutation lấy token CSRF mới. Điền trước Origin/CSRF để Swagger kiểm tra trường bắt buộc; Origin thật do browser gửi. Không persist authorization, không CDN/validator ngoài, CSP chỉ cho kết nối cùng origin.
- Cờ `GAVIX_SWAGGER_ENABLED`: true ở local profile/Compose; false mặc định ngoài local. Không thay đổi quyền API, OAuth/password flags, schema hoặc migration.
- Thêm kiểm thử asset/contract/feature flag/quyền truy cập và JavaScript interceptor; CI chạy `pnpm test:swagger`.
- Sửa bootstrap Testcontainers để nhận image PostgreSQL đã pin bằng digest, giữ nguyên image/version. Đây là lỗi ngăn suite khởi chạy, không đổi DB ứng dụng.

Các file chính: `apps/backend/pom.xml`, `SwaggerUiController.java`, resources `api-docs/`, `SecurityConfig.java`, cấu hình application/env/Docker, `apps/web/next.config.ts`, `infra/proxy/nginx.conf`, các test Swagger và safe defaults. Xem [hướng dẫn chạy](ACCOUNT_SETUP.md#swagger-ui).

## Kiểm chứng thực tế

- Maven `verify`: **39 tests**, 0 failures/errors/skipped, PostgreSQL **18.6**, Java 21. Sau khi clean build cache cũ chứa cấu hình H2 và khởi động lại Docker, toàn bộ suite pass.
- `node --test .../swagger-ui.test.mjs`: **6/6 pass**; fresh CSRF, thay header cũ, không gửi request ngoài origin, lỗi CSRF, tự điền required headers.
- OpenAPI validate/drift pass; YAML từ API Docker và Next.js bằng từng byte với contract trong repository.
- Docker runtime image build pass; Nginx `-t` pass; Compose config hợp lệ. Chạy API/PostgreSQL/Nginx bằng container kiểm thử riêng, không dùng DB dev.
- Frontend lint, typecheck, **2/2 unit tests** và production build pass. Lượt host dùng Node **24.21.0** có sẵn vì bản pin **24.18.0** chưa cài; không đổi pin repository.
- Direct Python Playwright / Chrome qua Nginx: desktop **1440×1000**, mobile **390×844**, 16 operations; GET `/auth/providers` trả 200, Origin/CSRF điền sẵn. ScrollY=400; scrollWidth=viewport; không lỗi page/console, không request ngoài origin. Ảnh và số đo local: `outputs/swagger-ui/{desktop,mobile}.png`, `results.json` (ignored).
- Playwright qua Next.js cũng tải đủ 16 operations và gọi GET 200. Các alias/YAML trả đúng nội dung. AGY bị tool policy chặn trước khi chạy; không báo kết quả này là AGY.

## Giới hạn

Browser chỉ thực hiện GET và kiểm tra input mutation, không đăng nhập hoặc gửi mutation. CSRF/auth được xác minh bởi test backend/JavaScript. Chưa kiểm tra live Google/GitHub vì thiếu credentials thật; không thêm bypass. Chưa chạy GitHub CI của thay đổi này. Bản sửa có sẵn của người dùng trong `apps/web/next-env.d.ts` được giữ nguyên.

Bản kiểm thử local chạy tại `http://127.0.0.1:18089/swagger-ui/index.html`, dùng ba container riêng `gavix-swagger-proxy`, `gavix-swagger-api`, `gavix-swagger-db` trên network `gavix-swagger-review`; DB kiểm thử ở tmpfs. Có thể dừng các container này khi xem xong. Không thay container/volume của stack dev đang có.
