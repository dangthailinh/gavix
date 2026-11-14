# HTML5: giữ tên file của creator

## Hành vi

Trước đây ZIP chỉ có `rubik_game.html` bị từ chối với `HTML5_INDEX_REQUIRED`. Đây là ràng buộc ingestion của GAVIX, không chứng minh file game bị hỏng. Nay giữ nguyên tên/nội dung/đường dẫn creator: ưu tiên `index.html` ở gốc nếu có; nếu không, mở file `.html` duy nhất trong ZIP, kể cả trong thư mục con và tên có khoảng trắng. Nhiều HTML không rõ trang bắt đầu vẫn trả `HTML5_ENTRY_AMBIGUOUS`; chưa có UI chọn entry riêng. Quy tắc tên ASCII an toàn và extension allowlist vẫn áp dụng.

## File và phạm vi

- `SafeHtmlArchive.java`: tự xác định entry, thêm launcher nội bộ khi cần, tính launcher vào giới hạn file/bytes. Giữ nguyên relative assets, scan/moderation và sandbox. Không thực thi uploaded code trên backend.
- `ZipEnvelope.java`: từ chối backslash trong raw ZIP filename trước khi thư viện có thể chuẩn hóa nó trên Windows.
- `HtmlArchiveTests.java`: kiểm tên tùy chọn, thư mục con, ưu tiên index, trường hợp mơ hồ, không ghi đè directory và giới hạn node; fixture giữ nguyên raw filename để test backslash thực sự.
- `apps/web/src/lib/i18n.ts`, `community-i18n.ts`: hướng dẫn vi/en theo quy tắc mới.
- Runbook HTML5, nghiệm thu local, TASKS và change log local cập nhật hành vi/trạng thái.

Không đổi OpenAPI, schema, migration hay biến cấu hình. Backend local đã rebuild/recreate; không push/deploy production. Game đã upload thành công trước bản sửa vẫn giữ nguyên.

## Kiểm chứng

- Maven `verify`: 121 tests, 0 failures/errors/skipped, BUILD SUCCESS; `test-results/studio-local-setup/backend-verify-html-entry.log`.
- Frontend lint, typecheck, 14 Vitest tests và Next production build thành công. Node local 24.22.1, pnpm 11.25.0; phiên bản Node pin trong repo vẫn 24.18.0.
- Java production extractor xử lý ZIP Rubik có `release-build/rubik game.html`, giữ assets cùng thư mục, tạo launcher; tổng giải nén 654.801 byte.
- Direct Python Playwright với output của extractor, CSP gateway và iframe `sandbox=allow-scripts`: desktop 1440×900, mobile 390×844 đều render WebGL, scramble/rotate/undo/flip thành công; không page/console errors hoặc external requests. Artifact: `test-results/html-entry-auto-20261113/browser-results.json` và PNG cùng thư mục.
- Studio offline help đã mở thực tế trên desktop/mobile; nội dung mới hiển thị, không overflow ngang/page errors hoặc request ghi dữ liệu. Artifact: `ui-help-results.json`, `desktop-ui-help.png`, `mobile-ui-help.png` trong cùng thư mục. AGY trước đó bị tool policy từ chối trước thực thi; đây là kết quả Direct Python Playwright.
- API container healthy; doctor 9/9. Bản Rubik người dùng upload qua UI trước thay đổi entry đã `AWAITING_REVIEW`, `html_ready=true`; Drive size/hash/private và hash cả ba assets khớp, gateway chặn game chưa duyệt và catalog chưa công khai. Bằng chứng `test-results/studio-local-setup/rubik-live-verified.json`. Không gọi fixture browser là một lần live UI upload khác.

## Còn lại

Chưa có UI chọn trang bắt đầu cho ZIP nhiều HTML không có index mặc định. Rubik gốc vẫn bị cắt hai mép trên mobile; thay đổi này không chỉnh layout game. Moderator độc lập, public play/withdraw và backup/restore live còn cần nghiệm thu; chưa đạt gate production. Không yêu cầu creator upload lại bản đã chờ duyệt chỉ để kiểm tên file.
