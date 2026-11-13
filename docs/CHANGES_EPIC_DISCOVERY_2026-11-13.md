# GAVIX — Bố cục khám phá và bộ lọc game

Ngày: 13/11/2026. Owner: D1 (`dangthailinh`). Nhánh: `codex/epic-discovery-filters`, từ `main` tại `9b595f9` (giữ nguyên cập nhật authz của nhóm). Trạng thái: đã triển khai và kiểm tra local; chưa push, mở PR hoặc deploy trong slice này.

## Yêu cầu và kết quả

Kết hợp cách chia bộ sưu tập của [Epic Games Store](https://store.epicgames.com/) và [trang Browse](https://store.epicgames.com/browse) với khung Steam hiện có. Giữ header, sidebar, hero, logo gốc và tone đen/chữ trắng; thêm:

- Một ô giới thiệu bộ sưu tập bên trái và sáu game dạng hàng nhỏ ở bên phải.
- Ba cột “Phát hành gần đây”, “Game trình duyệt”, “Thế giới phiêu lưu”, có đường phân cách mảnh và ảnh bìa gọn. Các tiêu đề và “Xem tất cả” dẫn tới bộ lọc tương ứng.
- Bảng lọc bên phải desktop, thu gọn bằng nút trên mobile; tìm kiếm, thể loại, loại game, áp dụng và xóa bộ lọc.
- Chuyển danh sách/lưới, bỏ từng điều kiện qua chip; các lựa chọn này lưu trên URL.
- Nội dung vi/en; hover nhẹ, tắt transition mới khi người dùng chọn giảm chuyển động.

Các bộ sưu tập có hình dùng snapshot FreeToGame hiện có, chỉ tại `/vi/demo` và `/en/demo`. Không sao chép giá, giảm giá, số người chơi hoặc thứ hạng từ Epic; không gán game bên ngoài thành game phát hành trên GAVIX. Notice DEMO UI và nguồn dữ liệu vẫn hiện trên trang.

## Phạm vi dữ liệu và khả năng lọc

| Khả năng | Danh mục cộng đồng `/{locale}` | Danh mục mẫu `/{locale}/demo` |
|---|---|---|
| Nguồn | API `/api/v1/games`, chỉ release được backend công bố | Snapshot 12 game FreeToGame đã có |
| Từ khóa | Tên game, theo SQL hiện tại | Tên, thể loại nguồn, nhà phát triển, mô tả |
| Thể loại | action, adventure, puzzle, casual, simulation | Cùng nhóm thể loại, mapping trong snapshot |
| Loại game | Mới phát hành, HTML5, có hỗ trợ AI | Mới phát hành, trình duyệt bên ngoài, Windows, AI |
| AI | Backend quyết định `ai_assisted` | Không có nguồn chứng minh AI, kết quả rỗng có giải thích |
| Sắp xếp | Giữ thứ tự hiện có của API | Ngày phát hành mới/cũ, tên A–Z |
| Trình bày | Danh sách/lưới trên dữ liệu API | Danh sách/lưới |
| Ba cột bộ sưu tập | Chưa gắn vào API thật | Có, dùng snapshot |

Không thêm bộ lọc giá, đánh giá hoặc “chơi nhiều nhất” khi chưa có dữ liệu/contract tương ứng. Nếu D2 bổ sung platform/sort hoặc thống kê bộ sưu tập cho API thật, cần cập nhật OpenAPI và client trước khi mở các lựa chọn đó trên trang cộng đồng.

## Các module và URL

| File dưới `apps/web/src/` | Trách nhiệm |
|---|---|
| `lib/catalog-query.ts` | Kiểu query, whitelist, chuẩn hóa và tạo URL giữ các điều kiện còn lại |
| `lib/catalog-i18n.ts` | Toàn bộ chuỗi mới vi/en |
| `components/catalog-filters.tsx` | Form GET và trạng thái mở/đóng mobile |
| `components/catalog-controls.tsx` | Chuyển list/grid và chip bỏ bộ lọc |
| `components/demo-discovery.tsx` | Ô bộ sưu tập, hàng game và ba cột đề xuất mẫu |
| `components/storefront.tsx` | Tích hợp panel/controls chung và giữ trạng thái khi chọn thể loại/tab/sidebar |
| `components/demo-catalog.tsx`, `lib/demo-games.ts` | Kết quả mẫu, Windows và sắp xếp |
| `app/styles/discovery.css` | Responsive cho các thành phần mới, được import từ `globals.css` |
| `app/[locale]/demo/page.tsx` | Kết nối query chuẩn hóa và bộ sưu tập mới |
| `app/[locale]/layout.tsx` | Khai báo `data-scroll-behavior` cho Next.js |

Query UI: `q`, `genre`, `type`, `sort`, `view`; anchor `#catalog`. `q` tối đa 100 ký tự; giá trị enum ngoài whitelist và tham số lặp không được dùng. `windows` và sort tùy chọn chỉ được chấp nhận ở trang demo. Backend vẫn nhận `q`, `category`, `type`, `page` như trước, không nhận `view`/`sort` mới.

- Chip bỏ một điều kiện giữ những điều kiện khác, sort và view. “Xóa tất cả” tại chip xóa q/genre/type; link reset trong panel đưa toàn bộ query về mặc định.
- Chọn tab “Mới phát hành” đưa sort về mới nhất; chuyển list/grid giữ các bộ lọc.
- Form GET áp dụng query và hoạt động bằng bàn phím; khi URL thay đổi, giá trị mặc định của form được cập nhật lại. Back/reload khôi phục điều kiện từ URL.
- Header đổi ngôn ngữ và ô tìm kiếm trên toolbar giữ hành vi cũ: mở route/tìm kiếm mới, không mang toàn bộ query. Không xem đây là khả năng giữ bộ lọc xuyên ngôn ngữ.
- Nhóm bộ sưu tập là gợi ý riêng; không biến mất theo bộ lọc kết quả bên dưới.

Không thay đổi backend, API contract, DB/migration, dependency, cấu hình auth hoặc hạ tầng. Đã xóa `DemoCollection` và CSS/chuỗi riêng của thành phần được thay thế để không còn hai cách render bộ sưu tập cũ/mới.

## Kiểm chứng

Các lệnh đã pass trên máy local: `pnpm contracts:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (16 tests / 6 files), `pnpm build`, `git diff --check` cho file thuộc slice. Build có kiểm tra TypeScript; lint/build được chạy lại sau chỉnh nhãn tìm kiếm và thuộc tính cuộn trang.

| Trường hợp trình duyệt Edge thật | Kết quả |
|---|---|
| Desktop 1440px, tablet 1024/768px, mobile 320px | Không tràn ngang; desktop có panel bên phải, mobile thu gọn |
| Windows + Phiêu lưu + `genshin` + sort tên | Đúng một kết quả Genshin Impact |
| Chuyển lưới, bỏ riêng chip từ khóa | Giữ Windows/Phiêu lưu/sort, ra Albion Online, Genshin Impact, Guild Wars 2 |
| Reload và Back | URL, ô nhập và kết quả khớp nhau |
| Mobile mở bộ lọc bằng Enter, chọn Trình duyệt + Mô phỏng | Đúng Elvenar và Forge of Empires; form thu gọn sau submit |
| Trình duyệt + Giải đố, sau đó xóa lọc | Trạng thái rỗng, rồi trở lại 12 game mẫu |
| Chuyển tiếng Anh trên mobile | `lang=en`, các tiêu đề và bộ lọc dịch đúng |
| Trang cộng đồng local | Bộ lọc hiển thị; API không kết nối được thì báo lỗi và có nút thử lại, không lẫn game mẫu |

Ảnh local (bị Git ignore): `.local/epic-ui/desktop-discovery.png`, `.local/epic-ui/desktop-filters.png`, `.local/epic-ui/mobile-filter-results.png`. Xem nhanh khi dev server chạy: `http://127.0.0.1:3000/vi/demo`.

Giới hạn bằng chứng: chưa nghiệm thu dữ liệu release thật, pagination thật hoặc đăng nhập/upload trong slice UI này vì API local không kết nối được. Không gọi đây là nghiệm thu production hay kết quả CI của nhánh mới. Bộ kiểm thử backend không chạy lại vì không đổi backend.

## Tự review và bàn giao

- Đã sửa xung đột CSS global làm radio cao/rộng như text input; selector chỉ áp dụng trong bảng lọc, không sửa form auth.
- Nhãn tìm kiếm danh mục thật chỉ nói “Tên game” theo contract/SQL hiện tại; tìm nhà phát triển chỉ được quảng bá ở demo.
- Đã thêm thuộc tính cuộn theo [hướng dẫn Next.js](https://nextjs.org/docs/messages/missing-data-scroll-behavior) sau khi browser báo cảnh báo, để chuyển trang/Back không bị smooth scroll ngoài ý muốn.
- Query được encode bằng `URLSearchParams`; React render text, không thêm HTML tùy ý. Không có secret, request ghi DB hay quyền mới.
- Bộ sưu tập render phía server, chỉ form mở/đóng dùng state; ảnh dùng component lazy/fallback hiện có. Không tải thêm API công khai theo mỗi lần lọc.
- Giữ nguyên các thay đổi tài liệu tài khoản/Turnstile đang có của công việc khác.

| Task | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| EPIC-01 | D1 | Snapshot demo đã có | Promo + ba cột bộ sưu tập | Hình/nguồn thật, link dẫn đúng, vi/en và responsive | Hoàn tất local |
| EPIC-02 | D1 | Query contract hiện có | Bộ lọc, chips, list/grid | Kết hợp lọc, reset/Back/reload đúng; không gửi field chưa hỗ trợ tới API | Hoàn tất local |
| EPIC-03 | D1 | EPIC-01/02 | Test và ảnh browser | 16 tests, lint/typecheck/build; desktop/mobile/empty state pass | Hoàn tất local |
| EPIC-04 | D2 | API local/staging hoạt động với release thật | Review tích hợp danh mục | Xác minh q/category/type, quyền công bố, phân trang và grid trên dữ liệu thật | Chờ môi trường dữ liệu thật |
| EPIC-05 | D3 | Chủ dự án yêu cầu phát hành + review nhóm | CI/PR/deploy và smoke | CI trên commit phát hành xanh, browser kiểm tra lại sau deploy | Chưa yêu cầu phát hành |

Rollback: revert commit UI của nhánh này nếu cần; không có migration hoặc dữ liệu phải khôi phục. D1/D2 cần peer review trước merge theo quy tắc nhóm; tự review local không thay thế review đó.
