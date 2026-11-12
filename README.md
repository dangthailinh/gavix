# GAVIX

Nền tảng web dành cho cộng đồng sáng tạo và chia sẻ game, bao gồm game được tạo bằng AI. Người dùng khám phá, chơi game HTML5 trên trình duyệt, theo dõi creator, đánh giá và quản lý thư viện cá nhân.

## Trạng thái dự án

Bộ kế hoạch MVP được duyệt ngày **12/11/2026**. Đã triển khai slice **UI + tài khoản trước** theo yêu cầu tiếp theo: storefront vi/en dùng logo GAVIX, đăng nhập Google/GitHub, hồ sơ/cài đặt, session JDBC và Creator Studio chuẩn bị trang game. Chưa triển khai production.

Google/GitHub đang tắt vì chưa có OAuth credentials. Không có đăng nhập giả. Catalog hiện trống; Studio chọn ZIP/ảnh trên thiết bị, xem trước và xuất JSON; upload R2, kiểm duyệt, phát hành và chơi game là phase tiếp theo.

Bộ kế hoạch MVP đã được chủ dự án duyệt ngày **12/11/2026**. Repository có backend Spring Boot với Authentication API (email/mật khẩu, Google, GitHub), migration PostgreSQL và integration tests. Frontend vẫn là placeholder; các module nghiệp vụ khác và deployment chưa được triển khai. Xem [hướng dẫn backend](backend/README.md).

Các giả định về ngân sách, tên miền, người kiểm duyệt và khả năng tương thích game vẫn phải được xác minh theo các gate P0–P5. Việc tạo repository không có nghĩa các task triển khai đã hoàn thành.

## Tài liệu

- **Developer 2 bắt đầu tại [HANDOFF_DEVELOPER_2.md](docs/HANDOFF_DEVELOPER_2.md)** — nhánh cần checkout, cách chạy, trạng thái OAuth và task tiếp theo.
- [Mục lục và phạm vi kế hoạch](docs/README.md)
- [Yêu cầu sản phẩm](docs/PRODUCT.md) và [thiết kế UX](docs/UX.md)
- [Kiến trúc hệ thống](docs/ARCHITECTURE.md) và [quyết định kiến trúc](docs/DECISIONS.md)
- [Database](docs/DATABASE.md), [API contracts](docs/API.md), [Security](docs/SECURITY.md)
- [Roadmap MVP 16–18 tuần](docs/ROADMAP.md) và [90 task cho hai developer](docs/TASKS.md)
- [Workflow Git và quy tắc phối hợp](docs/AGENTS.md)
- [Testing](docs/TESTING.md), [hạ tầng và chi phí](docs/OPERATIONS.md), [tự review](docs/REVIEW.md)

## Stack

Next.js + TypeScript; Java Spring Boot theo Modular Monolith; PostgreSQL; Cloudflare R2 và game gateway trên origin riêng; Docker và CI/CD. Redis chỉ thêm khi có nhu cầu đo được. Launcher, payment và công cụ sinh game bằng AI chưa nằm trong MVP.

## Bắt đầu cộng tác

```sh
git clone https://github.com/dangthailinh/gavix.git
cd gavix
git fetch origin
git switch --track origin/feat/account-platform-ui
```

Đọc `docs/README.md`, chọn task trong `docs/TASKS.md`, thống nhất contract trước khi triển khai hai phía. Làm trên nhánh ngắn và dùng pull request; không đưa secret, dữ liệu production hoặc file tạm vào Git.

Nhánh UI/account đang được bàn giao qua PR vào `main`. Đã đồng bộ scaffold của `nkhanh23` ở commit `c99777f`; `backend/` và `frontend/` được giữ nguyên để review. Ứng dụng đã kiểm chứng và các lệnh bên dưới dùng **`apps/backend/` + `apps/web/`**. Sau khi PR bàn giao merge, clone/branch mới từ `main`; xem handoff để thống nhất hai cấu trúc trước khi làm thêm backend.

## Chạy local

Yêu cầu Node.js ≥22.9, pnpm 11.25, JDK ≥17. Kiểm chứng trong lượt này dùng Node 24.18 và JDK 21.0.11; Java bytecode target 17. Maven Wrapper tải Maven 3.9.16. Không cần Docker để xem UI.

Terminal 1, từ root:

```powershell
pnpm install --ignore-scripts --frozen-lockfile
pnpm dev
```

Terminal 2:

```powershell
cd apps/backend
./mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=local' '-Dspring-boot.run.jvmArguments=-Xmx384m'
```

Mở **http://127.0.0.1:3000/vi**. Backend chỉ bind loopback :8080; Next proxy API/OAuth cùng origin. Profile local dùng H2 file ở `apps/backend/.local/` (gitignored). Profile mặc định dùng PostgreSQL và cookie Secure. Không dùng profile local cho server công khai.

Linux/macOS dùng `sh ./mvnw` thay `./mvnw.cmd`. Dừng hai terminal bằng Ctrl+C. Local chưa cần Redis/R2.

```powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @gavix/web start
# Backend:
cd apps/backend
./mvnw.cmd test
```

Xem [kết nối OAuth và API đã triển khai](docs/ACCOUNT_SETUP.md), [phạm vi UI](docs/ACCOUNT_UI_PHASE.md), [báo cáo kiểm chứng](docs/ACCOUNT_UI_REVIEW.md). Chủ dự án đã yêu cầu push GitHub để cộng tác ngày 12/11/2026; chưa triển khai website production.

Lệnh chạy và cấu hình database/SMTP/OAuth nằm trong [backend/README.md](backend/README.md). Không triển khai production nếu chưa có yêu cầu rõ của chủ dự án.
