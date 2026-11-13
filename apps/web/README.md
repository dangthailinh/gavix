# GAVIX Frontend

Giao diện storefront hiện dùng bố cục và hiệu ứng đơn giản theo hướng Steam. Xem [thay đổi UI và hướng dẫn sửa tiếp](../../docs/CHANGES_UI_2026-11-12.md).

## Danh mục demo để thử giao diện

Sau `pnpm dev`, mở `http://127.0.0.1:3000/vi/demo` hoặc `/en/demo`. Có 12 game mẫu từ FreeToGame, carousel, bộ lọc, tìm kiếm và trang chi tiết có gallery. Trang chủ có liên kết **Xem giao diện với game mẫu**. Demo không ghi vào database và không thay thế API game thật; session vẫn dùng backend thật.

Chạy `pnpm demo:refresh` từ root để cập nhật snapshot thủ công (không cần API key). Build không gọi API bên thứ ba. Ảnh vẫn cần kết nối tới nguồn khi chưa được Next Image cache. Xem [nguồn dữ liệu, phạm vi và nghiệm thu](../../docs/CHANGES_DEMO_CATALOG_2026-11-13.md).

Đây là **toàn bộ ứng dụng frontend của GAVIX**, dùng Next.js + React + TypeScript. Thư mục `frontend/` rỗng ở root đã được bỏ; phát triển giao diện tại `apps/web`.

## Mã nguồn cần biết

| Đường dẫn | Trách nhiệm |
|---|---|
| [src/app](src/app/) | Routes, layout và CSS; route vi/en |
| [src/components](src/components/) | Storefront, login, account, library, Studio, navigation |
| [src/lib/api.ts](src/lib/api.ts) | Gọi API cùng origin, CSRF và lỗi |
| [src/lib/i18n.ts](src/lib/i18n.ts) | Nội dung tiếng Việt và tiếng Anh |
| [src/components/auth-provider.tsx](src/components/auth-provider.tsx) | Session và đồng bộ khi quay lại tab |
| [public/brand](public/brand/) | Logo gốc do chủ dự án cung cấp |
| [../../packages/api-contract](../../packages/api-contract/) | Contract và types FE được generate |

## Chạy và kiểm tra

Chạy các lệnh sau **từ root repository**, không phải từ thư mục `frontend`:

```bash
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Mở `http://127.0.0.1:3000/vi` hoặc `/en`. Các màn hình chính: `/{locale}`, `/{locale}/login`, `/{locale}/account`, `/{locale}/library`, `/{locale}/studio`. Account/library cần session; Studio hiện là công cụ chuẩn bị bản nháp local, có thể mở khi chưa đăng nhập.

Frontend cần backend để đọc session và lưu tài khoản. Chạy PostgreSQL + `apps/backend` theo [ACCOUNT_SETUP.md](../../docs/ACCOUNT_SETUP.md). Khi chưa có OAuth credentials, nút Google/GitHub disabled là trạng thái đúng; không thêm login giả.

```bash
pnpm contracts:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Studio hiện hỗ trợ chọn file local và export metadata. Upload R2, lưu game trên server, kiểm duyệt và chơi game là các task tiếp theo; không coi trang Studio là pipeline upload đã hoàn tất.

Owner: D1 `dangthailinh`. Phối hợp D2 khi đổi API, D3 khi đổi Docker/CI. Xem [bàn giao nhóm](../../docs/HANDOFF_TEAM_3.md) và [README dự án](../../README.md).
