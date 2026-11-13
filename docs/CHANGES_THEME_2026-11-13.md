# Tone đen trắng, giữ bố cục Steam — 13/11/2026

Owner: D1 (`dangthailinh`). Bổ sung cho slice demo trên nhánh `codex/public-game-demo`.

## Yêu cầu và kết quả

Chủ dự án yêu cầu giữ nguyên bố cục Steam, đổi màu nền/chữ theo [Linime](https://linime.lol/). Đã xem trực tiếp giao diện và computed styles ngày 13/11/2026: các surface gần đen `#050505`, `#0b0b0d`, `#121214`, chữ `#f0f0f5`, chữ phụ `#a7a7af`. Dùng các màu này cho GAVIX; CTA nền trắng, chữ đen.

Chỉ thay giá trị màu và CSS variables trong 9 stylesheet: `globals.css`, `account-auth.css`, `drive.css`, `community.css` và `styles/{shell,store,demo,account,studio}.css`. Áp dụng cho storefront thật/demo, navigation, footer, card, filter, trang game, login/account và Studio.

Không đổi selector, grid/flex, kích thước, khoảng cách, breakpoint, font family, cỡ chữ, radius, animation, route, ảnh/logo hoặc logic. Màu báo lỗi/thành công và thương hiệu Google giữ ý nghĩa riêng; màu trang trí xanh của Steam được chuyển sang tông trung tính.

## Palette để sửa tiếp

Các token đặt tại `apps/web/src/app/globals.css`:

| Token | Giá trị | Vai trò |
|---|---|---|
| `--bg` | `#050505` | Nền trang |
| `--panel-deep` | `#0b0b0d` | Header/footer, nền sâu |
| `--panel` | `#121214` | Card, toolbar, form |
| `--panel-hover` | `#202024` | Hover/selected |
| `--text` / `--muted` | `#f0f0f5` / `#a7a7af` | Chữ chính/phụ |
| `--accent` / `--on-accent` | `#ffffff` / `#0b0b0d` | CTA và chữ trên CTA |
| `--accent-hover` | `#dedee4` | CTA hover |
| `--line` / `--line-strong` | `#ffffff1f` / `#ffffff38` | Viền |
| `--focus` | `#ffffff` | Focus bàn phím |

`--blue` và `--cyan` hiện là alias của `--accent`, để các component cũ tiếp tục dùng cùng palette. Khi thêm CSS, dùng token theo vai trò; tránh thêm mã xanh hardcode.

## Kiểm chứng và tự review

- Kiểm tra tự động diff của cả 9 stylesheet: sau khi bỏ khác biệt giá trị màu/token, nội dung CSS giống bản trước. Không thay bố cục hoặc typography.
- Browser so sánh chính xác rect của 8 khối trước/sau ở cùng viewport 1528px: header, toolbar, store layout, sidebar, featured, card grid, genre grid, catalog. Tọa độ và kích thước đều giống nhau.
- Xem trực quan desktop và mobile 390px; không tràn ngang. Computed body background `rgb(5,5,5)`, text `rgb(240,240,245)`; CTA trắng với chữ `rgb(11,11,13)`.
- Đã xem login: story/panel/social buttons chuyển về xám than. Backend local chưa chạy nên lỗi kết nối auth có trước vẫn hiển thị đúng; không tuyên bố auth đã hoạt động.
- Tự review sửa màu dấu chấm carousel selected và gạch dưới tab selected thành trắng, bảo đảm vẫn nhận biết trạng thái; giữ focus ring trắng.
- `pnpm lint`, `pnpm build` (bao gồm TypeScript), `git diff --check`: pass. Không thêm unit test cho thay đổi thuần CSS.
- Screenshot local (ignored): `.local/demo-ui/black-white-desktop.png`, `.local/demo-ui/black-white-mobile.png`.

## Bàn giao

Mở `http://127.0.0.1:3000/vi/demo` khi `pnpm dev` chạy để xem màu mới; trang chủ và login cũng dùng palette này. Lúc nghiệm thu local chưa push/deploy; sau yêu cầu phát hành của chủ dự án, thay đổi được đưa vào [PR #15](https://github.com/dangthailinh/gavix/pull/15), chờ CI và nghiệm thu Home Server. Hai tài liệu Turnstile/password đang sửa từ lượt trước không thuộc commit này. Rollback chỉ cần revert commit màu; không có migration hay dữ liệu cần phục hồi.
