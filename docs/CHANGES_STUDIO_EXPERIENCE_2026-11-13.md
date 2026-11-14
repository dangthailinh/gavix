# Studio experience — 13/11/2026

Phạm vi: thực hiện các cải tiến Studio được chủ dự án yêu cầu, nối API/giao diện và kiểm thử hành trình người dùng. Chỉ cập nhật workspace và runtime local; không push/deploy production. Các thay đổi chưa commit từ những lượt trước được giữ nguyên.

Sửa lỗi sau nghiệm thu: [ảnh kéo thả, popup và HTML dùng Tailwind/CDN](CHANGES_STUDIO_REPAIRS_2026-11-13.md).

## Trải nghiệm hiện tại

- Một thư viện “Game của tôi”, tìm theo tên và lọc bản nháp/đang xử lý/đã phát hành/cần chú ý. Mỗi game gom các phiên bản; không còn hai biểu mẫu nhập metadata độc lập.
- Luồng Thông tin game → Chọn file → Theo dõi trạng thái. Metadata hợp lệ tự lưu sau 1,5 giây; có Lưu ngay, thời điểm lưu, cảnh báo rời trang khi còn thay đổi và xử lý 412 giữ nội dung đang gõ. Không tự ghi đè bản mới từ phiên khác.
- Trang giới thiệu tùy chọn: ảnh bìa, tối đa năm screenshot, hướng dẫn, thiết bị và điểm mới của phiên bản. Xem trước bằng cùng component hiển thị trên trang game công khai. Release giữ snapshot riêng, sửa draft không sửa bản đã duyệt.
- Chọn/kéo ZIP, kiểm cấu trúc trong Web Worker, SHA-256 và dung lượng thật B/KiB/MiB. HTML5 kiểm CRC, đường dẫn, extension, kích thước giải nén và liệt kê HTML; nhiều HTML được chọn entry rõ ràng. Tên tùy ý vẫn được giữ. Native chỉ kiểm envelope/hash, không chịu allowlist file HTML5.
- Cảnh báo ZIP trùng chỉ so trong tài khoản hiện tại; creator quyết định có dùng cho phiên bản mới hay không. Dung lượng giữ chỗ, ảnh và phiên upload đang mở được hiển thị riêng.
- Tác vụ upload ở layout chung: tiến độ bytes đã được Drive xác nhận, dừng/tiếp tục, thu gọn và lỗi có cách xử lý. Chuyển trang trong cùng ngôn ngữ vẫn tải tiếp; đóng/tải lại tab phải chọn lại đúng ZIP. Hoàn tất truyền không được diễn giải thành đã phát hành.
- Mất response xác nhận: thử xác nhận file đã nhận trước, không ép upload lại. File/phiên giữ nguyên khi lỗi; hash ngăn resume bằng ZIP khác. Upload mới dùng idempotency key, retry không tự tạo release trùng.
- Trạng thái tự cập nhật mỗi 5 giây khi hiển thị. Timeline cho nhận file/quét/duyệt/phát hành; chặng chuẩn bị HTML5, retry, thời điểm thử tiếp theo và cảnh báo job lâu hơn 12 phút. Lỗi bản game tách khỏi việc dọn file; người dùng không phải hiểu `DELETE_PENDING`.
- Chuông thông báo và lịch sử đã đọc/chưa đọc lưu trong DB. Toast chỉ cho sự kiện mới. Đánh dấu đã đọc theo ID đang thấy, không đánh dấu nhầm sự kiện đến sau. Liên kết mở đúng game/phiên bản, kể cả phiên bản không nằm ở trang danh sách đầu.
- Thông báo trình duyệt chỉ sau khi creator bấm bật; polling 10 giây ở tab hiện và 30 giây khi ẩn. Đây không phải Web Push: đóng ứng dụng/trình duyệt sẽ không nhận thông báo hệ thống mới. Trình duyệt có thể trì hoãn timer tab nền.
- Chơi thử riêng tư sau scan đạt trên gateway cách ly; không tự phát hành. Moderator cũng có thể chơi thử và ghi lý do kiểm duyệt. Phiên bản đã phát hành có thể được chọn làm bản hiện hành, với kiểm tra cạnh tranh và quyền sở hữu.
- UI vi/en, desktop/mobile; các nút thu hồi, quay lại, lưu, lỗi và bước tiếp theo có nhãn rõ ràng. Không dùng số phần trăm giả cho scan/kiểm duyệt.

## API và dữ liệu

OpenAPI `0.6.0` trong `packages/api-contract/openapi.yaml`; generate bằng `node scripts/contracts.mjs --write`, kiểm bằng `node scripts/contracts.mjs`.

| Nhóm | Endpoint dưới `/api/v1` |
|---|---|
| Game/phiên bản | GET `/studio/library`, GET `/studio/library/{id}`, GET `/studio/library/{id}/versions`, POST `/studio/library/{id}/draft`, GET `/studio/releases/{id}` |
| Kho/tệp trùng | GET `/studio/usage`, GET `/studio/duplicates?sha256=...` |
| Bản hiện hành | POST `/studio/releases/{id}/activate` với `expectedCurrentReleaseId` |
| Thông báo | GET `/studio/notifications?before=...`, POST `/studio/notifications/read` với `throughId`, GET `/studio/releases/{id}/events` |
| Ảnh | POST `/studio/library/{id}/media` raw PNG/JPEG; GET `/game-media/{id}` |
| Chơi thử | POST `/studio/releases/{id}/preview`; gateway gọi GET `/play-preview-access/{id}` với capability header |

Draft/release bổ sung `presentation`; release có `entryPoint`, thời điểm/chặng job, `reviewNote`. Field mới tùy chọn ở request để giữ tương thích. Quota 50 draft chỉ tính game chưa có release. Owner/role lấy từ principal và DB; mutation giữ CSRF/Origin. Query có parameter, ownership và phân trang.

Migration additive `V202611130006__studio_experience.sql` nằm trong `db/upgrade`. Tạo `studio_media`, `release_events`, `game_preview_grants`, cột metadata/job và index. Trigger sự kiện chạy cùng transaction đổi trạng thái; lịch sử backfill là đã đọc. Giữ nguyên migration đã áp dụng, dữ liệu game và quyền account.

Ảnh PNG/JPEG tối đa 2 MiB, chiều <=4096 và <=8 triệu pixel; decode rồi re-encode loại metadata/phần nối thêm. Giới hạn 30 ảnh/game, 200 ảnh/account; ảnh giống nhau trong game được tái sử dụng. Ảnh private theo owner; reviewer được đọc ảnh trong release chờ duyệt; public chỉ khi ảnh thuộc bản hiện hành đã phát hành. Bỏ ảnh khỏi draft không xóa bytes còn có thể được release cũ tham chiếu.

Preview: capability ngẫu nhiên 32 byte, DB chỉ lưu SHA-256; hết hạn 15 phút, mở lại xoay key theo viewer/release. Kiểm trạng thái scan/release, tài khoản và vai trò trên mỗi asset request. Không truyền cookie/OAuth token vào game. Gateway không log capability, `no-store`, `no-referrer`, CSP/iframe `sandbox allow-scripts` không `allow-same-origin`. Thu hồi chặn request mới; UI kiểm 30 giây/focus rồi tháo iframe. Bytes đã tải không thể thu hồi khỏi bộ nhớ người chơi.

## Kiểm chứng

- Backend: `apps/backend/mvnw.cmd verify` — **161 tests đạt**, 0 failure/error/skipped. PostgreSQL Testcontainers thật; 6 tests Studio mới kiểm quyền/CSRF, snapshot media, quota/duplicates, sự kiện/idempotency, preview xoay key/hết hạn/thu hồi và chuyển current version. Storage/scanner được mock ở integration test, không đại diện cho một lượt Google login/upload live mới.
- Frontend: **29 Vitest tests đạt**; gồm 6 preflight tests cho custom entry, nhiều HTML, index ưu tiên, traversal, CRC và native build. Lint, typecheck, production build và contract drift đều đạt. Bước đóng gói Windows ban đầu gặp output symlink cũ; giữ bản output cũ dưới tên khác rồi build sạch thành công, không sửa source hoặc tắt kiểm tra để né lỗi.
- **17 hành trình đạt** bằng Direct Python Playwright với Chrome thật, context riêng và API/Drive fixture: tạo game, nhiều thể loại, tự lưu, cover/presentation, quay lại giữ file, upload, trạng thái và notification; vi/en ở 1440×1000 và 390×844. Kiểm lỗi xác nhận, quota, file sai, ZIP hỏng, trùng file, xung đột/typing khi lưu, chuyển trang và private preview bị thu hồi. Có kiểm chuyển current version, deep link từ notification, thông báo tab ẩn và hủy điều hướng khi chưa lưu. Live guest desktop/mobile đạt, ba endpoint Studio từ chối anonymous bằng 401. Không dùng cookie/profile cá nhân; mọi API/Drive write trong browser suite bị intercept.
- Gateway Nginx/container thật và browser thật: nested HTML có dấu cách, JS tương đối chạy khi bấm Play; sai token, public chưa duyệt, thiếu file và thu hồi đều bị chặn; credential không chuyển upstream, capability không có trong log. Authorization server là fixture riêng; quyền backend được kiểm ở integration tests. Chạy lại: `python scripts/tests/check_studio_gateway.py` từ repo, cần Docker + Python Playwright/Chrome đã cài; test tự dọn container/network của nó.
- Chính artifact Rubik đã scan được sao chép đọc từ volume local vào gateway thử riêng: **desktop 1280×800 và mobile 390×844 đều đạt**. Bấm/tap nút bắt đầu, đợi xáo trộn, canvas WebGL hiển thị, chọn mặt U và xoay làm Moves tăng 0→1, Undo về 0, đổi góc camera. Không sửa file game gốc, không đổi trạng thái release, không dùng phiên tài khoản thật. Authorization cho gateway thử là fixture; đây là kiểm chứng gameplay của artifact thật, không phải lượt upload Drive live mới.
- AGY bị tool policy chặn ở lần thử trước; không thử lại. Kết quả browser ở đây là **Direct Python Playwright**, không phải AGY.

Bằng chứng local (gitignored): `test-results/studio-experience-backend-verify.log`, `studio-experience-frontend-tests.log`, `studio-experience-lint.log`, `studio-experience-typecheck.log`, `studio-experience-build.log`, `studio-experience-20261113/browser-results.json` và ảnh desktop/mobile; `studio-gateway-acceptance/results.json` + `playtest.png`.

Gameplay Rubik: `test-results/studio-rubik-acceptance/results.json`, `desktop-playtest.png`, `mobile-playtest.png`; kiểm reload sau conflict bản nháp mới: `studio-experience-20261113/conflict-reload-results.json`. Đã xem ảnh chụp thực tế để kiểm tra bố cục, không chỉ dựa vào DOM assertions.

## Runtime local và rollback

- Backup DB và assets trước nâng cấp ở `.local/studio-experience-before/database.dump` (53.596 byte), `game-assets.tgz` (162.590 byte, archive đọc được). Image cũ giữ tag `gavix-api:studio-before-experience-20261113`. Backup riêng tư, không commit.
- API `gavix-studio-local-api-1` cổng 8098; gateway `gavix-studio-local-game-gateway-1` cổng 8091; frontend 3000. DB `gavix_studio_merge_20261113` đã lên 006. Dùng **`docker compose -p gavix-studio-local`** cùng overlay local: `.env` có COMPOSE_PROJECT_NAME khác nên không dựa vào tên mặc định.
- Readiness local đạt 9/9; API/gateway healthy. Rubik hiện có vẫn `AWAITING_REVIEW`, 162.488 byte, hash không đổi và HTML ready. Không tự duyệt/publish game hoặc đổi role.
- Rollback code dùng image cũ, giữ schema/history; dừng preview route khi rollback gateway/API không đồng bộ. DB/assets restore phải phối hợp từ backup riêng, không drop bảng hay repair checksum.

## Giới hạn nghiệm thu

Không chạy lại Google OAuth + upload Drive bằng phiên người dùng trong lượt này; không thể gọi đó là live end-to-end đã đạt. Chưa kiểm tải lớn/đa replica hay production TLS/DNS. Quy trình moderator vẫn bắt buộc. Thông báo chỉ hoạt động khi trang còn mở; không có email/Web Push. Quota và retention cleanup beta giữ nguyên; chưa có xóa draft/garbage collection ảnh không còn tham chiếu. Danh sách này không đồng nghĩa các tính năng đã triển khai bị mock trong ứng dụng: fixture chỉ nằm ở kiểm thử.

Quan sát Rubik ở viewport mobile thật 390×844: thao tác và HUD hoạt động, nhưng camera trong artifact game phóng khối lớn làm cắt hai mép. Đây là giới hạn bố cục/camera của game được tải lên, không phải lỗi upload hoặc quyền preview. Tối ưu camera mobile của file game là công việc riêng; lượt này không chỉnh nội dung artifact đã quét.
