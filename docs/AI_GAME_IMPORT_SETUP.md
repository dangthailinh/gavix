# Game AI — nhập danh mục game ngoài

Module giữ **metadata và URL** trong PostgreSQL. Game chạy trong iframe từ máy chủ tác giả; không tải ZIP, lưu HTML/JS/WASM, ảnh/âm thanh binary vào DB, tạo release giả hoặc gán tác giả thành user GAVIX.

## Cấu hình

Migration: `db/upgrade/V202611160001__ai_game_catalog.sql`, dùng chung hai lịch sử Flyway theo [MIGRATIONS.md](MIGRATIONS.md). Backup và kiểm tra trên DB thử nghiệm trước khi áp lên môi trường có dữ liệu; không sửa initializer hoặc chạy down migration.

Backend:

```dotenv
GAVIX_AI_GAMES_ENABLED=true
GAVIX_AI_GAMES_JOBS_ENABLED=true
```

Module đọc mặc định `true` để hiển thị danh mục đã duyệt; worker quét mặc định `false`. Tắt jobs dừng nhận quét/kiểm tra mới và ngừng lấy checkpoint mới; tắt module chặn API danh mục/policy. Request đang chạy có thể hoàn thành. Rollback giữ toàn bộ metadata, checkpoint và audit; không drop bảng. Sau khi bật lại, item đang chạy bị mất worker được lấy lại khi lease ba phút hết hạn.

Web cần `GAVIX_API_INTERNAL_URL` trỏ **trực tiếp backend tin cậy** (local `http://127.0.0.1:8080`, Compose `http://api:8080`). Proxy server dùng URL này để cấp CSP cho đúng document. Với Next chạy trực tiếp, cấu hình URL khi build để rewrites khớp, và khi start cho policy runtime. Không trỏ nó tới website nguồn.

`infra/compose/stack.yaml`, `compose.production.yaml` và `studio-local.yaml` khai báo flags; hai stack chứa web cũng khai báo internal API origin. Quét không tự chạy khi deploy. Các API quản trị vẫn cần ADMIN thật, email đã xác minh và CSRF/Origin hiện có.

## Vận hành hiện tại

Theo yêu cầu ngày 16/11, đã gỡ trang và liên kết admin khỏi web. `/vi/admin`, `/en/admin` và các trang `/admin/ai-games` trả 404. Backend quản trị vẫn bảo vệ bằng ADMIN/session/CSRF cho giai đoạn quản trị sau; không thêm endpoint đăng nhập giả.

Danh mục chung `/api/v1/discovery/games` kết hợp release đã công khai của tác giả ACTIVE với mọi game ngoài PUBLISHED. Trang chủ, ô tìm kiếm, thể loại, tab browser/AI, phân trang và sắp xếp đều dùng danh mục này. Game ngoài tiếp tục chơi ở `/vi/ai-games/{id}` (hoặc en), với CSP riêng từng document.

Công cụ operator local chỉ chấp nhận database bản sao có tiền tố `gavix_ai_local_` trong container `gavix-postgres-1`:

```powershell
python scripts/ai-games-local.py --database gavix_ai_local_20261116 scan
python scripts/ai-games-local.py --database gavix_ai_local_20261116 status
python scripts/ai-games-local.py --database gavix_ai_local_20261116 export --file .local/ai-games-review/catalog.json
python scripts/ai-games-browser-review.py --catalog .local/ai-games-review/catalog.json --output .local/ai-games-review/browser --workers 2
python scripts/ai-games-local.py --database gavix_ai_local_20261116 review --file .local/ai-games-review/decisions.json
```

Scan lấy checkpoint và chống trùng. Browser review mở Chrome desktop/mobile trong context riêng, không có cookie GAVIX, sandbox giống player và cổng loopback riêng mỗi lượt. Báo cáo render/HTTP không phải phê duyệt. Operator phải xem ảnh, nội dung, kiểm controls và ghi quyết định từng URL. File quyết định chứa `id`, `play_url`, `version`, `approved`, `note`; thao tác apply kiểm version/URL, trạng thái, hạn 24h của header và ghi audit với actor NULL (operator ngoài web), không giả danh user.

Snapshot đưa lên Git gồm metadata toàn bộ game đã quét, quyết định duyệt/giữ nháp và source attribution; không có account, cookie, token, binary hoặc session local. Migration snapshot không ghi đè game đã tồn tại, nội dung sửa tay hoặc trạng thái ẩn. Theo yêu cầu mới, migration 003 công khai toàn bộ snapshot; game chặn/lỗi vẫn có trang chi tiết và link tới nguồn, không được cấp iframe.

## Nguồn và giới hạn

- TryAIgame: trang chủ + bốn trang model, lấy Play URL công khai. Steam/store/download/video bị loại; không gọi `/fragments/`.
- AI8Games: danh mục và JSON-LD VideoGame trên trang chi tiết, lấy URL tác giả, không iframe trang giới thiệu; không gọi `/api/`. Nhãn “Plays here” của nguồn không thay thế kiểm tra ở origin GAVIX. Game có video giới thiệu vẫn có thể có URL browser gốc; URL video đơn thuần bị loại.
- Mỗi host tối đa một request/giây, lịch dùng DB chung giữa worker. Timeout connect 5s, read 15s, tổng request 25s; tối đa 5 hop; HTML danh mục 2 MiB, robots 256 KiB. 429/503 tôn trọng Retry-After (tối đa một giờ), tối đa ba lần thử lỗi tạm thời. Lỗi từng trang hiển thị mã trong job, không xóa dữ liệu cũ.
- Tuân thủ robots; lỗi/redirect robots không xác minh được làm hoãn kiểm tra. SPA trả HTML cho robots.txt được coi là fallback không chứa robots và không tải body. Header game cũng không tải/drain body.
- DNS resolver kiểm toàn bộ IP trả về và dùng chính IP đó để kết nối; không private/link-local/reserved, credentials, local hostname, IP literal hoặc port tùy ý. Không chuyển cookie/token GAVIX tới nguồn. Không thực thi mã game trên server.
- Iframe chỉ tạo sau khi bấm Chơi; Dừng tháo DOM. Sandbox `allow-scripts allow-same-origin allow-pointer-lock`, không popup/top-navigation/forms; chặn quyền camera/mic/geolocation/payment/clipboard. Fullscreen thuộc khung GAVIX.
- CSP chỉ thêm các origin đã kiểm vào document chi tiết công khai; lỗi policy không thêm origin. Player kiểm lại policy trước mỗi lần chơi và mỗi 30s/khi focus. Link rời player dùng document navigation để không giữ CSP của game ở trang khác.
- Thumbnail chỉ qua Next image proxy ở `tryaigame.com/assets/covers/` và `ai8games.com/shots/`, không query, chỉ ảnh định dạng cho phép; lỗi có fallback.

Tool không bỏ header chống iframe, giải CAPTCHA hoặc xử lý login của tác giả. Không hứa offline, đồng bộ save/achievement hoặc khả năng chơi mọi game. Nguồn có thể đổi nội dung/redirect sau kiểm tra; CSP giới hạn origin nhưng không chứng minh nội dung trên origin đó an toàn. Quyền sử dụng dựa trên xác nhận của chủ dự án. Có thể công khai metadata mà không khẳng định đã chơi thử.

## API và kiểm thử

Contract duy nhất: [OpenAPI](../packages/api-contract/openapi.yaml). Public `/api/v1/ai-games`; admin `/api/v1/admin/ai-games` gồm imports/job, metadata, audit, check, publish (playedSuccessfully=false bỏ yêu cầu chơi thử, không đổi embed status), hide, embed-policy. Phân trang 24; lọc q/genre/model/source, admin thêm visibility.

Frontend: `pnpm contracts:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Backend: `mvnw.cmd verify` trên PostgreSQL test riêng. `AI_GAMES_LIVE_TESTS=true` bật smoke nguồn thật; thêm `AI_GAMES_LIVE_FULL=true` đọc tất cả trang AI8Games, không nhập/công khai dữ liệu.

Nếu Docker không chạy, dùng `TEST_DATABASE_URL` của DB riêng có hậu tố `_test`; suite có TRUNCATE. Hai test `ProfileProxyHttpTests` vẫn cần Docker. Lệnh local loại riêng suite đó: `mvnw.cmd "-Dtest=*Tests,!ProfileProxyHttpTests" "-Dspring.test.context.cache.maxSize=4" verify`. Đây không thay thế CI PostgreSQL 18.6 + Docker.

Bằng chứng và phần chưa xác minh: [change log](CHANGES_AI_GAMES_2026-11-16.md).

Browser QA bản mới: khởi động Next production cổng 3000 với API thật 8098 và danh mục đã duyệt; chạy `python scripts/ai-games-discovery-qa.py`. Script chỉ đọc dữ liệu công khai và thao tác UI không ghi dữ liệu. Bằng chứng ở `.local/ai-games-discovery-qa/`. Không cài browser/dependency hoặc tái sử dụng profile riêng.

## Công khai toàn bộ không qua duyệt

Yêu cầu cập nhật ngày 16/11: toàn bộ 136 game trong snapshot được PUBLISHED qua `V202611160003`; giữ 29 VERIFIED, 55 CANDIDATE, 39 BLOCKED, 13 ERROR. Chỉ CANDIDATE/VERIFIED có origins hợp lệ và không LOGIN/PAID mới nhận policy iframe. URL đổi/lỗi thu hồi iframe nhưng không làm biến mất mục đã công khai. HIDDEN vẫn giữ. Game bị chặn có nút mở website nguồn, không proxy bỏ header.

Operator local có thể dùng `export --file ...` rồi `publish-all --file ...`; thao tác kiểm URL/version, chỉ đổi DRAFT thành PUBLISHED, ghi audit OWNER_PUBLISHED_WITHOUT_REVIEW. Các lượt quét mới vẫn do operator chủ động chạy và dùng publish-all sau quét; không lịch tự động.
