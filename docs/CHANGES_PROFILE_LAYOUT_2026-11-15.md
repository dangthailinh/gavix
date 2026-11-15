# Profile layout — Steam + Epic, 15/11/2026

Owner D1, branch `codex/profile-api`. Theo hai ảnh tham chiếu chủ dự án gửi: profile cộng đồng lấy cấu trúc hai cột của Steam; trình chỉnh sửa lấy cách chia nhóm và menu bên trái của Epic. Giữ logo, màu nhấn GAVIX và API đã triển khai; không thêm tính năng thanh toán, XP, huy hiệu, trạng thái online hay thời gian chơi giả.

## Thay đổi

- Profile: avatar vuông lớn, ảnh bìa làm nền phần nhận diện; tên/bio/ngày tham gia và nút chỉnh sửa. Nội dung chính gồm game nổi bật dạng hàng, 4 hoạt động gần đây và 4 bình luận, có đường xem toàn bộ.
- Cột phải: điều hướng kèm số lượng đúng quyền, preview tối đa 4 bạn bè. Phần riêng tư vẫn khóa, không hiển thị số lượng. Không tải preview friends nếu riêng tư hoặc trống.
- Settings: sidebar có nhận diện, icon và mục đang chọn. Mỗi lần chỉ hiện một nhóm thông tin/ảnh/privacy/showcase; các editor vẫn giữ state và dùng chung ETag. Chuyển mục không mất draft, có dấu nhắc chưa lưu. Hash `#profile-info|images|privacy|featured` mở đúng mục trực tiếp.
- Desktop/tablet dùng hai cột; mobile chuyển nav thành vùng cuộn ngang độc lập, các trường nhập và nút lưu xếp dọc. Chỉ tải 4 mục cho preview, giữ 20 mục/cursor ở danh sách đầy đủ.

## File

- `apps/web/src/components/profile/profile-page.tsx`, `profile-sidebar.tsx` (mới), `profile-content.tsx`, `profile-settings.tsx`.
- `apps/web/src/app/profile-layout.css` (mới), locale layout import, `lib/profile-i18n.ts`, `lib/use-cursor-page.ts`.
- `scripts/profile-layout-visual-qa.py` (mới): browser layout với fixture chỉ trong test, không login hoặc mutation thật.
- `scripts/profile-ui-qa.py`: cập nhật selector/menu và kiểm tra giữ draft khi chuyển mục; vẫn dùng Spring Boot/PostgreSQL thật khi Docker sẵn sàng.

## Kiểm chứng

- Node 24.18.0: TypeScript, lint, Vitest **33/33**, production build pass. Không đổi dependency, contract, backend hoặc database trong lượt chỉnh bố cục.
- Direct Python Playwright/Chrome, viewport 1440, 820 và 390: profile/settings/images/privacy, **12 screenshot**, không page error hoặc overflow. Kiểm tra bố cục hai cột, chuyển mục bằng bàn phím/touch, scrollLeft/scrollY thật, hover, giữ draft và deep link vi/en. Report/ảnh: `.local/profile-layout-visual/`. Tái chạy: `python scripts/profile-layout-visual-qa.py` khi frontend đang chạy.
- Browser visual dùng response tổng hợp trong context kiểm thử, **không phải nghiệm thu nghiệp vụ API thật**. Không thêm fixture hoặc bypass vào ứng dụng/DB local.
- Sau khi Docker được mở lại, đã chạy **10/10 luồng integration pass** trên frontend mới, Spring Boot + PostgreSQL 18.6 test riêng, session/password/CSRF thật, chỉ Turnstile thay trong test source. Bao gồm public/privacy/cursor, ETag và giữ draft khi chuyển mục, upload, showcase, bạn bè/block, comment/notification, moderation, mobile/touch/vi-en và guest gate. Không page error/overflow, 10 screenshot mới. Evidence: `.local/profile-layout-qa-final.log`, `.local/profile-ui-real/report.json` và ảnh cùng thư mục.
- Lượt đầu bị timeout trong transport `route.fetch` của script kiểm thử và selector report khớp cả dialog đóng. Đã tách HTTP transport từng request, giữ headers/body/status thật và giới hạn selector vào dialog đang mở; chạy lại từ database test mới đạt toàn bộ. API local của người dùng không bị đổi hoặc dùng làm fixture.
- AGY bị tool review từ chối trước khi chạy (`blocked by policy`), không retry; browser được kiểm bằng Direct Python Playwright.
- `apps/web/next-env.d.ts` giữ nguyên hash có trước. Không push, merge hoặc deploy.

## Còn lại

D1/D2 review trước merge. Frontend dev đang phục vụ ở `http://127.0.0.1:3000`, API local 8098 và database/gateway/scanner đều healthy. HTTP smoke trang chủ/profile/settings/auth session/gateway trả 200. Web chạy trong terminal do Codex quản lý; lệnh `Start-Process` tạo tiến trình nền độc lập bị automatic review chặn (`blocked by policy`). Harness/DB kiểm thử đã được dừng sau nghiệm thu, giữ dịch vụ local để chủ dự án test.
