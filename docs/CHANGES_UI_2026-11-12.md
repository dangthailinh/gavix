# GAVIX — Giao diện cửa hàng đơn giản theo hướng Steam

Ngày 12/11/2026. Owner: D1 (`dangthailinh`). Phạm vi: frontend `apps/web`; giữ phần Docker/Swagger đã có trên main `32f5040`.

Cập nhật sau bàn giao: chủ repo đã xử lý lỗi tài khoản GitHub; full CI trên commit UI `b95b6bc` đã pass ở [run 43189305673](https://github.com/dangthailinh/gavix/actions/runs/43189305673). [Bằng chứng CI](CI_STARTUP_DIAGNOSTIC.md) bổ sung cho browser/local checks bên dưới; các giới hạn ghi theo lượt UI ban đầu được giữ làm lịch sử.

## Yêu cầu và kết quả

Chủ dự án muốn giao diện và hiệu ứng đơn giản như [Steam Store](https://store.steampowered.com/). Bản cũ có hero chữ lớn, hình tay cầm, quỹ đạo trang trí và các ô thể loại nhiều màu. Bản mới dùng header tối, toolbar xanh, sidebar gọn, khung nổi bật gồm ảnh bên trái và thông tin bên phải, danh mục game bên dưới.

- Giữ logo gốc của GAVIX; không lấy logo hoặc ảnh game của Steam.
- Bỏ đồ họa quỹ đạo/tay cầm trang trí và phần quảng bá lớn. Hover chỉ đổi màu nền, chữ hoặc viền trong 120 ms; hỗ trợ `prefers-reduced-motion`.
- Chưa có game phát hành: hiển thị trạng thái trống và đường dẫn chuẩn bị trang game trong Studio. Không thêm game, giá, lượt chơi, carousel hoặc nút chơi giả.
- Giữ tìm kiếm, bộ lọc thể loại/loại game và nội dung Việt/Anh. Khung nổi bật là Server Component riêng, không thêm JavaScript animation hoặc dependency.
- Bổ sung Thư viện ở navigation chính. Menu mobile và thể loại đóng bằng Escape, trả focus đúng chỗ; menu thể loại đóng khi chọn mục.
- Sửa skip link: `main` nhận `tabIndex={-1}` để liên kết “Đến nội dung chính” đưa focus vào nội dung, thay vì chỉ cuộn trang.

## Chỗ sửa tiếp

| File | Trách nhiệm |
|---|---|
| [storefront.tsx](../apps/web/src/components/storefront.tsx) | Sidebar, thể loại, bộ lọc và danh mục trống |
| [store-featured.tsx](../apps/web/src/components/store-featured.tsx) | Khung nổi bật; hiện là trạng thái chờ game phát hành |
| [shell.tsx](../apps/web/src/components/shell.tsx) | Header, toolbar tìm kiếm, menu và footer |
| [store.css](../apps/web/src/app/styles/store.css) | Bố cục storefront và responsive |
| [shell.css](../apps/web/src/app/styles/shell.css) | Header/footer/menu, logo và breakpoint |
| [globals.css](../apps/web/src/app/globals.css) | Màu, nút và các style dùng chung |
| [i18n.ts](../apps/web/src/lib/i18n.ts) | Nội dung vi/en; cập nhật cả hai khi đổi copy |
| [layout.tsx](../apps/web/src/app/[locale]/layout.tsx) | Điểm đến có thể nhận focus của skip link |

CSS dùng chung ảnh hưởng cả login/account/Studio/about; khi sửa breakpoint cần kiểm tra các trang này. Mobile cuộn ngang riêng dải thể loại, không cuộn ngang toàn trang.

## Config, API và migration

Không đổi API/OpenAPI, session/OAuth, database, migration, dependency, Docker hoặc cấu hình môi trường. Frontend vẫn gọi backend thật; không thêm mock login hoặc bỏ kiểm tra quyền. Studio vẫn chỉ chuẩn bị bản nháp local; upload R2, kiểm duyệt và chơi game chưa triển khai.

## Bằng chứng kiểm chứng

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (2 unit tests), `pnpm contracts:check` và `pnpm build`: pass.
- Browser thật bằng Playwright CLI/Edge, chạy frontend production standalone: storefront ở 320, 390, 768, 1024 và 1440 px không tràn ngang.
- Tìm kiếm, xóa lọc, chọn thể loại, tab danh mục, chuyển vi/en, CTA Studio, menu mobile và phím Escape: pass.
- Login, Studio, account và about ở 320/1024 px: render được, không tràn ngang. Account/login đã kiểm trạng thái không kết nối backend; đây không phải kiểm thử session đã đăng nhập.
- Skip link: kiểm thử đầu tiên phát hiện focus vẫn ở `BODY`; sau khi thêm `tabIndex={-1}`, focus đến `main#main` đúng. Kiểm tra reduced motion pass.
- Không có JavaScript page error hoặc console error ngoài các request auth thất bại dự kiến do backend offline. Không intercept/mock request để làm kết quả xanh.
- Production build có một lượt lỗi `EBUSY` trên Windows vì preview đang giữ thư mục standalone. Dừng đúng process preview của task, build lại thành công; dừng preview trước khi rebuild trên Windows.

Ảnh kiểm chứng local nằm trong `outputs/gavix-simple-ui/`: `store-desktop.png`, `store-mobile.png`, `store-mobile-en.png`. Đây là artifact không commit; chạy ứng dụng để review từ checkout khác.

**Giới hạn môi trường:** Docker chưa chạy. Automatic approval review chặn thao tác mở Docker Desktop với lý do `blocked by policy`; không thử vượt chặn. Lượt UI này không chạy lại integration backend/PostgreSQL và không chứng minh Google/GitHub live login. GitHub Actions có lỗi khởi động được ghi riêng trong [CI_STARTUP_DIAGNOSTIC.md](CI_STARTUP_DIAGNOSTIC.md); kiểm trạng thái run của PR, không suy từ kết quả local thành CI xanh.

## Tự review và bàn giao

Đã rà correctness, readability, module boundaries, security và performance. Sửa lỗi focus phát hiện từ browser; giữ query giới hạn 100 ký tự, thể loại/type allowlist và React escaping. Thay đổi không thêm API call, animation loop hoặc thư viện mới. Logo gốc được giữ nguyên.

| Việc tiếp theo | Owner | Dependency | Deliverable / acceptance | Trạng thái |
|---|---|---|---|---|
| Review giao diện theo thiết bị thực tế | D1 | Bản UI này | Kiểm contrast/focus, vi/en và các chiều rộng mục kiểm chứng | Sẵn sàng review |
| Kết nối khung nổi bật/danh mục với game đã duyệt | D1 | D2 cung cấp catalog API + contract đã review | Ảnh/tên/thông tin lấy từ API; có loading/error/empty; chỉ hiện chơi khi release hợp lệ | Chưa làm |
| Catalog và publication API | D2 (`nkhanh23`) | Theo roadmap ingestion/moderation | Contract được D1 review; không public build chưa duyệt | Chưa làm |
| Xác minh auth trên stack thật và CI | D3 (`tranvinhmanhhung`) | Docker/runner hoạt động, OAuth config khi thử live | Browser qua proxy → API → PostgreSQL; đính kèm kết quả thật | Chưa chạy trong lượt UI này |

Rollback source: revert commit/PR giao diện; không có bước rollback database. Hướng dẫn chạy: [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), [README frontend](../apps/web/README.md), [bàn giao nhóm](HANDOFF_TEAM_3.md).
