# Game AI và danh mục chung — 16/11/2026

Game nhập từ nguồn ngoài nay xuất hiện trong trang chủ, tìm kiếm tên/tác giả, bộ lọc thể loại/browser/AI, sắp xếp và phân trang. Trang Game AI giữ bộ lọc nguồn/model riêng. Chơi từ origin tác giả trong iframe sandbox; không tạo release hoặc tài khoản tác giả giả. Theo yêu cầu mới, gỡ route và liên kết admin khỏi web; API quản trị vẫn cần ADMIN/session/CSRF, dùng cho giai đoạn sau.

## Mã và dữ liệu

- `apps/backend/.../aigames`: parser TryAIgame/AI8Games, HTTPS public DNS/socket validation, robots, rate limit, redirect/body bounds, durable job/lease/checkpoint, idempotent import, audit, policy và API. Worker có scheduler riêng; scheduler nền giữ pool size đang cấu hình.
- `apps/backend/.../discovery`: union mọi game ngoài công khai và release công khai của chủ ACTIVE; cùng tìm kiếm/lọc/sắp xếp/phân trang. Không lộ draft/hidden; game không nhúng được có trang nguồn dự phòng.
- `db/upgrade/V202611160001`: schema metadata/job/audit. `V202611160002`: snapshot **136 metadata**, **29 PUBLISHED / 107 DRAFT** ở quyết định ban đầu; `V202611160003` theo yêu cầu mới đưa cả **136 game công khai** mà không giả trạng thái đã chơi thử; source attribution và ghi chú kiểm duyệt, không binary/account/token. Conflict giữ bản ghi, chỉnh sửa và trạng thái ẩn có sẵn. Test migration kiểm replay không tái công khai.
- `apps/web/src/components/game-catalog.tsx`, `store-featured.tsx`, `storefront.tsx`, filters/shell/query/i18n: dùng API discovery thật. Routes `/{locale}/ai-games` và detail dùng components player/image/catalog riêng; vi/en, loading/empty/error/retry.
- `ai-game-frame-policy.ts`, `proxy.ts`, `next.config.ts`: CSP chỉ cấp origin đã duyệt trên document chơi, policy lỗi thì không cấp; document navigation khi rời player; thumbnail allowlist có fallback. Không mở frame-src hoặc image proxy tùy ý.
- Một OpenAPI trong `packages/api-contract`, TypeScript types được sinh; env/Compose bật phần đọc danh mục mặc định, worker tắt mặc định. Surefire giới hạn bốn Spring test contexts để tránh giữ quá nhiều connection pool trong full suite.
- `scripts/ai-games-local.py`, `ai-games-browser-review.py`, `build-ai-game-seed.py`, `ai-games-discovery-qa.py`: vận hành trên DB local bản sao, thu bằng chứng signed-out, đóng gói metadata và QA giao diện thực. Không tạo session/bypass login.

## Kiểm chứng

- Contract check, TypeScript, ESLint, Vitest **51/51**, Swagger JS **6/6**, Python integration **18/18**, Next production build đạt.
- Backend local: suite 230 tests (loại riêng SMTP Windows), một live-source test opt-in skipped; lỗi so sánh JDBC array trong test snapshot đã sửa, hai test snapshot chạy lại và verify/build JAR đạt. Các test còn lại đạt. Test SMTP loopback trên Windows trả SocketException: connection aborted by host software; được giữ nguyên và chạy đầy đủ trên CI Linux, không thay hoặc bỏ assertion. Kết quả CI đầy đủ là gate trước merge.
- Direct Python Playwright: 84 game candidate × desktop/mobile, thêm 56 lượt controls × hai viewport; xem [quyết định từng game](AI_GAME_REVIEW_2026-11-16.md). Đây là smoke/play-start, không phải chơi hết game.
- QA GAVIX **55 assertions pass** với toàn bộ 136 game công khai, signed-out desktop/mobile: trang chủ/search/filter/genre/pagination, empty state, en, CSP riêng, iframe tạo theo click/Stop, nút mở nguồn trong khung gọn cho game bị chặn, admin 404. Báo cáo local `.local/ai-games-discovery-qa/report.json`.
- Hallmark, Taste, Impeccable và React guidelines được áp dụng trong hệ thiết kế hiện hữu. Impeccable detector không báo finding ở phạm vi đổi; Hallmark không FAIL, spacing reflex của hệ cũ được giữ theo brief. Không chạy AGY/render detector; browser QA dùng Direct Python Playwright.

## Giới hạn vận hành

39 game bị header chặn iframe và 13 lỗi kiểm tra nguồn vẫn công khai metadata, có link mở nguồn. 55 candidate chưa qua thử chơi cũng công khai và nhận iframe nếu policy hợp lệ. Hai job đọc hết danh mục nhưng FAILED do lỗi URL; không che số lỗi. Không bypass robots, login, CAPTCHA hoặc header. Chỉ lưu URL/metadata; game vẫn phụ thuộc nguồn. `checked_at` ghi ngày kiểm, không bảo đảm nguồn mãi hoạt động. Chưa có kiểm thử toàn bộ gameplay, save xuyên domain hoặc OAuth live mới.

Theo yêu cầu chủ dự án, nhánh sẽ được đưa qua PR vào main và theo dõi workflow CI cùng workflow xuất image. Không thực hiện deploy thủ công lên máy chủ production. Xem [runbook](AI_GAME_IMPORT_SETUP.md) và [migrations](MIGRATIONS.md).
