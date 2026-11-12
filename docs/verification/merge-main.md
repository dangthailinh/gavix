# Kiểm chứng merge main local — 12/11/2026

## Phạm vi và giải quyết conflict

Nhánh `feat/docker-setup` bắt đầu từ `f510f0e`, tích hợp main `4f1d515` có runtime account hợp nhất, rồi merge tiếp `fd9626b051d02ae3b0353db6784561fee03e1e95` dọn thư mục và tài liệu. Commit sau không đổi mã ứng dụng hoặc dependency; không cần chạy lại suite chỉ vì tài liệu. Bước merge ban đầu chỉ lưu local; sau khi kiểm chứng, chủ dự án yêu cầu push bản tích hợp lên `main`. Mã nghiệp vụ `apps/backend/src/main`, UI `apps/web/src`, OpenAPI, generated types và lockfile giữ nguyên từ main.

Docker của nhánh cũ được điều chỉnh theo cấu trúc mới: chuyển Dockerfile nhiều stage vào `apps/backend`, dùng service `api` + `web`, route frontend thật qua proxy, giữ app role riêng và proxy trust, chia Compose dev/stack/services để CI không cần S3 secrets. PostgreSQL dev/test cùng pin 18.6. Mẫu `.env` mới dùng HTTP 8088/DB 5433; `.env` cũ không bị ghi đè, vẫn hỗ trợ tên biến và cổng cũ. Cập nhật smoke helper, hướng dẫn Docker và `infra/README.md`.

## Kiểm tra đã chạy trên bản tích hợp

| Kiểm tra | Kết quả |
|---|---|
| `pnpm install --frozen-lockfile --ignore-scripts` | PASS; lockfile không đổi |
| `pnpm contracts:check` | PASS; OpenAPI hợp lệ, generated types không drift |
| `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` | PASS; 2 frontend tests |
| `pnpm audit --prod --audit-level high` | PASS |
| Docker test project `gavix-test`, Maven `verify` | PASS; **35 tests**, 0 failures/errors/skipped, PostgreSQL thật và app role không superuser |
| API/web image build | PASS; Java 21 và Node 24.18.0 build trong Linux, không cần jar/dependencies host |
| Root Compose đầy đủ, platform dev+stack và profile scanner config | PASS; đường dẫn build/mount đúng; CI config chỉ có GAVIX_DB_PASSWORD cũng resolve |
| Project Docker riêng `gavix-merge`, `up --no-build --wait` | PASS; API, web, proxy, PostgreSQL, Mailpit, S3 đều healthy |
| `nginx -t` | PASS |
| `node scripts/smoke-stack.mjs` | PASS; UI, API guest/providers, CSRF/Origin, password disabled mặc định, CSP |
| `python infra/scripts/smoke.py` | PASS; 12 checks health/UI/CSRF/body limit/Mailpit/S3 signed access/private buckets |

Test PostgreSQL gồm hai lịch sử migration, identity/session, OAuth fixture, UI contract và trusted/untrusted proxy. Không sửa migration từ main. Node host thực tế 24.21.0 (24.18.0 chưa cài trên host); image frontend build đúng Node 24.18.0 theo main. Không đổi cấu hình Node máy người dùng.

## Browser thực tế

Direct Python Playwright, Chrome headless, hai context độc lập desktop 1440×1000/mobile 390×844, truy cập Docker proxy `http://127.0.0.1:18088`. Kiểm `/vi`, `/en`, `/vi/login`, `/en/login`, `/vi/account`, `/vi/studio`; screenshot từng trang, kiểm overflow, scroll thật, menu mobile và chuyển ngôn ngữ. Không đăng nhập, submit form hoặc upload file.

**PASS:** 12 lượt trang HTTP 200, 12 screenshot tồn tại; document width bằng viewport 1440/390, không tràn ngang. ScrollY thay đổi trên mọi trang dài; trang account desktop vừa viewport nên scrollY=0 là đúng. Menu mobile mở/đóng và chuyển sang `/en/studio` với html lang=en đều thành công. Không có page error, Console error hoặc HTTP ≥400 được quan sát trong lượt browser này.

Ảnh và số đo nằm ở `outputs/merge-latest-ui/`, report JSON ghi kết quả thực tế; các artifact này gitignored. Đã xem ảnh desktop storefront và mobile login để kiểm layout. Lượt thử host Next.js trước đó bị automatic review chặn (`blocked by policy`); không chạy lại lệnh đó. AGY không có web server ở lượt thử cũ và không tạo được kết quả hoàn tất. Bằng chứng browser của bản hợp nhất dùng **Direct Python Playwright trên stack Docker được khởi chạy thành công**, không ghi là AGY.

## Isolation và giới hạn

- Stack dev cũ `gavix` vẫn chạy healthy; không chạy migration mới trên volume dev và không xóa dữ liệu. Stack smoke dùng project riêng `gavix-merge`, HTTP 18088/DB 55433/Mailpit 18025/SMTP 11025/S3 19000; đã dừng sau QA bằng `down`, không xóa volumes.
- Test DB `gavix_auth_test` trên tmpfs, project `gavix-test`, đã cleanup sau test; không dùng DB dev cho suite có TRUNCATE.
- Không chạy lại scanner/EICAR, fixture đăng ký/email hoặc restore drill trong lượt merge; cấu hình scanner giữ từ bản Docker cũ. Live OAuth và production/staging gates vẫn chưa được xác nhận. Bằng chứng trong báo cáo này là kiểm chứng local trước push; trạng thái GitHub Actions của lần push tiếp theo cần xác minh riêng.
- Log local: `outputs/merge-latest-{backend-tests,images,runtime,platform-smoke,infra-smoke,browser}.log`, cùng log contract/lint/typecheck/web build/tests. Không commit secret, screenshot hoặc fixture.
