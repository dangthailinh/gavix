# Studio nối Draft API — 13/11/2026

Yêu cầu tiếp theo của chủ dự án: nối API bản nháp đã làm với giao diện. Owner D1; D2 review API/auth, D3 review QA. Tiếp tục nhánh `codex/studio-draft-api`, không push/deploy và không đổi backend trong lượt UI này.

## Hành vi

- `/vi/studio` và `/en/studio` hiển thị khu vực bản nháp cho creator/admin đã xác minh. Guest thấy yêu cầu đăng nhập; tài khoản thiếu quyền thấy hướng dẫn quyền thật, không có mock login trong runtime.
- List/get/create/update dùng OpenAPI types và API `/studio/games`. Lưu nháp độc lập với Drive: lỗi hoặc tắt storage không chặn form draft. POST giữ clientRequestId khi retry cùng payload; PATCH dùng If-Match từ phiên bản đã tải.
- Khi 412, giữ nội dung đang nhập, chặn ghi đè và cho phép tải phiên bản mới sau xác nhận bỏ thay đổi chưa lưu. Chuyển draft/new draft khi đang sửa cũng có xác nhận; reload/đóng tab có beforeunload guard.
- Checkbox nhiều thể loại dùng chung cho draft, form upload và công cụ chuẩn bị HTML5 ngoại tuyến. Chặn không chọn thể loại; hiển thị đủ thể loại của draft/build; JSON export ngoại tuyến cũng giữ categories.
- “Lưu và chọn bản game” lưu metadata rồi điền form upload với cùng gameId, metadata và categories. Chọn lại cùng draft reset form/file cũ. Không bật upload khi Drive hoặc HTML5 chưa cấu hình; không chạy ZIP trên platform origin hoặc bỏ qua scan/moderation.
- Form upload/list build được tách khỏi wrapper storage. Lỗi refresh danh sách không làm ngừng truyền file; list sử dụng keyed fetch để không nháy dữ liệu trang cũ.
- Công cụ ngoại tuyến vẫn ở phần thu gọn, được ghi rõ chỉ xuất về máy. Ảnh bìa tại công cụ đó chưa lưu lên server. vi/en tập trung; chính sách privacy có mô tả metadata draft lưu theo tài khoản.

## File

- `apps/web/src/components/draft-studio.tsx`: editor/list, lưu và xử lý conflict.
- `apps/web/src/components/category-picker.tsx`: nhóm checkbox có legend, focus và touch target.
- `apps/web/src/components/creator-builds.tsx`, `drive-studio.tsx`: chọn draft, upload/resume và storage/auth gates.
- `apps/web/src/lib/game-drafts.ts`, `game-drafts.test.ts`: typed API/payload và test transport.
- `apps/web/src/lib/draft-i18n.ts`, `drive-i18n.ts`: nội dung vi/en.
- `apps/web/src/components/studio.tsx`, `apps/web/src/lib/studio.ts`, `studio.test.ts`: nhiều thể loại cho chuẩn bị/export ngoại tuyến.
- `apps/web/src/app/drive.css`: responsive form/chips/actions.
- Docs này, STUDIO_DRAFT_API.md và TASKS.md: cập nhật phạm vi và bằng chứng. `next-env.d.ts` có thay đổi dev-path từ trước được khôi phục sau Next build, không đưa vào thay đổi chức năng.

## Kiểm chứng

- Frontend 5 test files / **14 tests pass**, ESLint, TypeScript và Next production build pass. Node kiểm tra 24.22.1 có sẵn; không sửa pin 24.18.0 hoặc cài dependency. Contract drift check pass.
- Transport tests: CSRF mới, POST retry cùng key, gửi nhiều thể loại, PATCH If-Match, 412 không retry/không sửa input, ngừng khi không lấy được CSRF. Đây là test fetch fixture; backend/PostgreSQL đã được kiểm ở [lượt API](CHANGES_STUDIO_API_2026-11-13.md).
- AGY launch bị automatic tool review từ chối **trước thực thi**, lý do `blocked by policy`; AGY không chạy, không retry. Dùng Direct Python Playwright + Chrome headless theo standing authorization.
- Browser read-only: 10 case vi (guest/creator/no-role/list-error/upload-ready × desktop 1440×900/mobile 390×844), 2 case en cho chuyển draft đã lưu sang upload. Không có horizontal overflow: scrollWidth/clientWidth lần lượt 1440/1440 và 390/390; scrollX=0; scrollY thực thay đổi.
- Xác nhận GET detail đổ dữ liệu vào form, checkbox giữ nhiều lựa chọn, Space đổi checkbox, touch chọn thêm category, nút upload bị khóa khi storage chưa bật và prefill đúng title/platform/categories khi bật. Console/pageerror của case en không có lỗi; cả 10 case vi không có pageerror; lỗi HTTP 503 của case list-error là chủ động tạo để kiểm UI lỗi.
- Browser fixtures chỉ ở context Playwright; mọi mutation bị chặn và kiểm chứng danh sách mutation rỗng. Không đăng nhập thật, không submit/create/update/upload, không dùng profile/cookie riêng tư. Không coi bằng chứng này là live login, live Drive hoặc end-to-end ghi DB qua browser. 412 được kiểm ở transport test; chưa thực hiện conflict save bằng browser.
- 12 screenshot đã tồn tại trong `test-results/studio-ui/` (gitignored), đã xem ảnh desktop/mobile. Kết quả số đo ở `results.json`, `extra-results.json`; script kiểm tra cũng chỉ là local artifact.

## Còn cần khi triển khai

Deploy backend chứa migration 130004 và API 0.5 cùng frontend này theo quy trình được duyệt. Cần creator thật, Drive/scanner/HTML5 config để nghiệm thu lưu và upload game thật. Không tự cấp role, thay credentials hay deploy trong lượt này.
