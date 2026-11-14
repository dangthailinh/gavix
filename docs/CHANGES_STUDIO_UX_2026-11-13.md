# Creator Studio: một luồng nhập thông tin và tải file

## Vấn đề và hành vi mới

Trước đây “Bản nháp của tôi” mở sẵn form metadata, đồng thời “Tải bản game” mở một form khác có cùng tên/mô tả/thể loại/nền tảng. Người dùng khó biết phải dùng form nào và tưởng cần nhập lại thông tin.

Luồng chính nay chỉ hiển thị một form ở mỗi bước:

1. **Thông tin game**: nhập metadata và nhiều thể loại. “Tiếp tục: chọn file” chuyển sang bước tiếp theo; game mới chưa tạo draft hay upload ở thời điểm này.
2. **Chọn file**: hiển thị tóm tắt metadata, nhập phiên bản và chọn ZIP. Có nút chỉnh sửa metadata; giữ file/phiên bản đã chọn khi quay lại cùng game/nền tảng.
3. **Theo dõi trạng thái**: chỉ hiện sau complete thành công. Có xác nhận đã nhận file và dẫn đến danh sách tiến trình; không đồng nghĩa đã duyệt/phát hành.

“Lưu để làm sau” là tùy chọn, vẫn dùng draft API và If-Match. Mục mở lại game đã lưu được thu gọn thay vì đặt một form thứ hai cạnh upload. Không buộc mọi game mới tạo draft nên không làm quota 50 drafts thành giới hạn của luồng upload trực tiếp. Version mới giữ gameId, cho sửa metadata trước chọn file; resume có bước chọn lại ZIP và kiểm hash, không yêu cầu điền metadata lại.

## Các file

- `apps/web/src/components/creator-builds.tsx`: điều phối ba bước, target metadata, resume, trạng thái nhận file; giữ idempotency key khi retry; khóa thao tác đổi game trong lúc lưu/upload.
- `apps/web/src/components/draft-studio.tsx`: editor duy nhất cho metadata; lưu tùy chọn; mở lại game đã lưu; giữ input khi conflict; chuẩn bị metadata cho version mới.
- `apps/web/src/components/build-upload-form.tsx`: form file/phiên bản và summary metadata, không nhập lặp các trường game.
- `apps/web/src/components/drive-studio.tsx`: bỏ thông báo kỹ thuật dài khỏi đầu luồng khi cấu hình bình thường.
- `apps/web/src/lib/game-drafts.ts`: type metadata dùng cho cả game chưa lưu và game đã có gameId.
- `apps/web/src/lib/draft-i18n.ts`, `drive-i18n.ts`, `i18n.ts`: nhãn/hướng dẫn vi/en rõ nhiệm vụ, đổi CTA “Tải lên Drive” thành “Tải bản game lên”, sửa thông báo ngoại tuyến lỗi thời.
- `apps/web/src/app/drive.css`: thanh bước, summary, saved games và xác nhận gọn trên desktop/mobile, dùng theme từ main.
- Tài liệu draft API, local acceptance và change log này cập nhật hành vi.

Không thay backend/OpenAPI/migration, quyền truy cập, scanner hoặc moderation. Không tạo/mở khóa account hoặc thêm auth mock vào ứng dụng. Các thay đổi trước merge main được giữ nguyên. Không push/deploy.

## Kiểm chứng

- Frontend lint, typecheck, production build đạt; 23 Vitest tests / 8 files đạt.
- **8 ca Direct Python Playwright với contract fixtures chỉ trong context kiểm thử**: VI desktop/mobile, EN desktop; tạo game không gọi draft API; quay lại chỉnh metadata giữ ZIP/phiên bản; retry complete giữ clientRequestId; save/reopen và conflict 412 giữ input; storage tắt vẫn lưu được; HTML5 tắt vẫn chọn native; upload từ draft giữ gameId/If-Match; version mới và resume đúng hash.
- Các request API/Drive trong 8 ca trên được chặn và trả fixture trong trình duyệt; không gửi request ghi dữ liệu tới API/Drive thật, không lấy cookie/profile người dùng. Đây là kiểm chứng UI/contract, không phải live Google login/upload. Không dùng kết quả này thay cho kiểm thử backend/Drive thật trước đó.
- Đo desktop 1440×1000/mobile 390×844, không tràn ngang hoặc page errors; mỗi bước nhập chỉ một form chính hiển thị. Đã xem screenshots.
- Hai ca guest trên local thật, không intercept API: vẫn thấy yêu cầu đăng nhập, không thấy creator form; draft API trả 401.
- Doctor local 9/9, `git diff --check` đạt. Backend không đổi trong lượt này nên không chạy lại bộ backend suite.
- Bằng chứng ignored: `test-results/studio-ux-20261113/` chứa logs, browser-results.json, guest-results.json và PNG. Bản sao file trước chỉnh ở `.local/studio-ux-before/`.

## Giới hạn

Chưa thực hiện lại upload bằng Google account thật trong lượt UX. Saved game details và release đã gửi vẫn là hai tài nguyên API: sửa thông tin đã lưu không sửa release cũ; version mới tạo snapshot mới. Các bước duyệt/phát hành production vẫn nằm ngoài phạm vi này.

## Bổ sung: bỏ form ngoại tuyến trùng trên Studio

Người dùng phát hiện phần “Ý tưởng của bạn, điểm khởi đầu mới” vẫn chứa form tên/mô tả/thể loại thứ hai. Nguyên nhân: route Studio dùng wrapper ghép `DriveStudio` với công cụ `PreparationStudio` cũ trong một mục thu gọn. Công cụ cũ chỉ xuất metadata về máy và không chia sẻ state với luồng tải game. Kiểm chứng trước đó chỉ đếm form trong `.creator-flow`, chưa bao phủ mục ngoại tuyến này.

- `apps/web/src/app/[locale]/[section]/page.tsx` nay render trực tiếp `DriveStudio`; form ngoại tuyến không còn được render hoặc tải vào bundle qua route Studio. Code công cụ cũ vẫn được giữ, không xóa dữ liệu hay sửa backend/API/config/migration.
- Lint, typecheck, production build và 23 tests / 8 files đạt.
- Direct Python Playwright: 4 ca creator với fixture GET cách ly (vi/en × desktop/mobile), 2 ca guest dùng API local thật đều đạt. Kiểm trên toàn trang: chỉ một form metadata cho creator, không có `.local-preparation`, không tràn ngang, không page errors; guest vẫn yêu cầu đăng nhập và draft API trả 401. Không đăng nhập, gửi form, upload hoặc ghi dữ liệu thật trong lượt này.
- Đã xem ảnh desktop 1440px và mobile 390px; bằng chứng tại `test-results/studio-single-form-20261113/`. AGY trước đó bị tool policy từ chối trước thực thi; không chạy lại, kết quả browser ở đây là Direct Python Playwright.
- Không push/deploy. Người dùng tải lại Studio local để nhận giao diện đã sửa.
