# GAVIX

Nền tảng web dành cho cộng đồng sáng tạo và chia sẻ game, bao gồm game được tạo bằng AI. Người dùng khám phá, chơi game HTML5 trên trình duyệt, theo dõi creator, đánh giá và quản lý thư viện cá nhân.

## Trạng thái dự án

Bộ kế hoạch MVP đã được chủ dự án duyệt ngày **12/11/2026**. Repository có backend Spring Boot với Authentication API (email/mật khẩu, Google, GitHub), migration PostgreSQL và integration tests. Docker local gồm proxy/API, PostgreSQL, Mailpit, S3 fixture và scanner tùy chọn. Frontend vẫn là placeholder; các module nghiệp vụ khác và deployment cloud chưa được triển khai. Xem [hướng dẫn backend](backend/README.md) và [Docker](docs/DOCKER.md).

Các giả định về ngân sách, tên miền, người kiểm duyệt và khả năng tương thích game vẫn phải được xác minh theo các gate P0–P5. Việc tạo repository không có nghĩa các task triển khai đã hoàn thành.

## Tài liệu

- [Chạy toàn bộ phần hệ thống hiện có bằng Docker](docs/DOCKER.md)
- [Mục lục và phạm vi kế hoạch](docs/README.md)
- [Yêu cầu sản phẩm](docs/PRODUCT.md) và [thiết kế UX](docs/UX.md)
- [Kiến trúc hệ thống](docs/ARCHITECTURE.md) và [quyết định kiến trúc](docs/DECISIONS.md)
- [Database](docs/DATABASE.md), [API contracts](docs/API.md), [Security](docs/SECURITY.md)
- [Roadmap MVP 16–18 tuần](docs/ROADMAP.md) và [90 task cho hai developer](docs/TASKS.md)
- [Workflow Git và quy tắc phối hợp](docs/AGENTS.md)
- [Testing](docs/TESTING.md), [hạ tầng và chi phí](docs/OPERATIONS.md), [tự review](docs/REVIEW.md)

## Stack dự kiến

Next.js + TypeScript; Java Spring Boot theo Modular Monolith; PostgreSQL; Cloudflare R2 và game gateway trên origin riêng; Docker và CI/CD. Redis chỉ thêm khi có nhu cầu đo được. Launcher, payment và công cụ sinh game bằng AI chưa nằm trong MVP.

## Bắt đầu cộng tác

```sh
git clone https://github.com/dangthailinh/gavix.git
cd gavix
```

Đọc `docs/README.md`, chọn task trong `docs/TASKS.md`, thống nhất contract trước khi triển khai hai phía. Làm trên nhánh ngắn và dùng pull request; không đưa secret, dữ liệu production hoặc file tạm vào Git.

Quick start Docker từ root: copy `.env.example` thành `.env` nếu chưa có, thay password local, chạy `docker compose up -d --build --wait --wait-timeout 240`. Kiểm tra `http://localhost:8080/healthz`, hộp thư `http://localhost:8025`. Trang `/` trả 404 vì frontend chưa được xây dựng.

Lệnh kiểm thử, scanner và backup nằm trong [docs/DOCKER.md](docs/DOCKER.md); cấu hình API/OAuth trong [backend/README.md](backend/README.md). Không triển khai production nếu chưa có yêu cầu rõ của chủ dự án.
