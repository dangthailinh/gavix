# Hợp nhất Studio vào main — 14/11/2026

Chủ dự án yêu cầu merge toàn bộ slice Studio hiện tại và theo dõi CI/CD. Base đã fetch: `5661bca` trên `origin/main`; không ghi đè công việc của nhánh khác. Bản này hợp nhất backend, contract, frontend và gateway đã kiểm thử local trong các lượt trước.

## Hành vi mới

- Draft theo tài khoản, nhiều thể loại, autosave và kiểm soát xung đột; một luồng thông tin → chọn file → trạng thái.
- Upload có tiến độ, dừng/tiếp tục, idempotency, preflight ZIP, chọn HTML khởi chạy tùy tên và quản lý nhiều phiên bản.
- Ảnh bìa/screenshot kéo thả, trang giới thiệu, timeline, thông báo, private playtest sau scan và chuyển phiên bản đã duyệt.
- Sửa OAuth redirect qua proxy, Drive resumable CORS và parser ZIP kiểm đường dẫn gốc; không bypass login/ownership/scan/moderation.
- Sửa popup/encoding; game gateway hỗ trợ HTTPS CDN/Tailwind/Three.js trong opaque sandbox. Chi tiết: [Studio experience](CHANGES_STUDIO_EXPERIENCE_2026-11-13.md), [Studio repairs](CHANGES_STUDIO_REPAIRS_2026-11-13.md).

## Cấu hình, migration và rollback

- Hai migration mới trong `db/upgrade`: `V202611130005__game_drafts.sql`, `V202611130006__studio_experience.sql`. Không sửa migration đã phát hành. Backup trước nâng cấp; rollback image giữ schema và dữ liệu. [Runbook migration](MIGRATIONS.md).
- Dùng các biến Drive/scanner/HTML5 đã có. `infra/compose/studio-local.yaml` chỉ dành cho local, yêu cầu chọn DB bản sao rõ ràng. `.env.drive.example` chỉ chứa tên biến rỗng. Không commit secret, local DB, game người dùng hoặc artifacts kiểm thử.
- Cập nhật smoke cleanup để xóa event do trigger tạo trước release. Mở rộng backup/restore fingerprint từ 7 lên 11 bảng: thêm draft, media bytes, event và preview grant; seed/cleanup chỉ fixture UUID trong stack CI trống.
- Sửa giới hạn body của cả proxy local/server: endpoint ảnh Studio nhận tối đa 2 MiB đúng contract, các endpoint khác giữ 1 MiB. Smoke gửi 2 MiB tới endpoint ảnh để kiểm API vẫn từ chối anonymous bằng 401; vượt giới hạn trả 413. Không nới quyền upload hoặc chuyển ZIP qua proxy.

## Kiểm chứng trước PR

- Java 21 + Maven verify: **161 tests, 0 failures/errors/skipped**, build thành công trên PostgreSQL 18.6 Testcontainers riêng.
- Frontend: ESLint, TypeScript và **29 unit tests** đạt. Contract validate/generated drift đạt; **6 Swagger JavaScript tests** đạt.
- Browser trước merge: 17 luồng cũ + 9 ca sửa lỗi desktop/mobile vi/en; gateway Nginx thật, CDN thật với Little Hex nguyên gốc. Phân biệt API fixture với live acceptance trong [báo cáo sửa lỗi](CHANGES_STUDIO_REPAIRS_2026-11-13.md).
- CI trên PR sẽ kiểm toàn bộ container smoke, migrations, backup/restore và production configuration; không coi kết quả local là CI đã pass. Kết quả Actions gắn vào PR/commit để kiểm tra đúng SHA.

## Phạm vi release

Workflow `CI` chạy trên PR; `Publish Gavix images` chạy sau push `main`, gọi lại toàn bộ checks và chỉ publish bộ images đã xác minh. Workflow hiện tại **không tự deploy website**. Theo dõi cả PR CI và main release đến kết luận cuối; không force-push/main bypass hoặc tắt test để lấy kết quả xanh.

Owner tiếp quản: D1 giao diện, D2 API/contract/migrations, D3 CI/images và vận hành. Production cần bước rollout riêng theo runbook, backup và cấu hình thực tế; merge không tự cấp quyền phát hành game người dùng.
