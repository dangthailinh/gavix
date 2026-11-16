# Demo game HTML5 Y8 — cập nhật 16/11/2026

## Phạm vi

Yêu cầu: lấy một số game HTML5 từ Y8 và chơi thử trong GAVIX. Slice này thêm danh mục `/vi/demo/html5` và `/en/demo/html5`, trang riêng cho mỗi game, nút Chơi/Dừng/Toàn màn hình, hướng dẫn vi/en và liên kết nguồn. Giữ tông đen/trắng hiện tại.

Nguồn được chọn là [Games for your website](https://www.y8.com/games_for_your_website), nơi Y8 cung cấp mã iframe cho publisher. Snapshot hiện có 12 game: Puppy Match, Animal Jigsaw Puzzle, Block Sort, World Flags Quiz, Neon Jump, Solitaire Hawaiian, Ping Pong 3d, Car Push Driving, Word Connect, Diary Maggie: Smoothie Craze, Lexi Desert Glow và Snake Rush 3d. Không tải/rehost JS, WASM, ZIP, video hay gỡ logo/quảng cáo. Tag HTML5/WebGL phản ánh metadata nguồn; HTML5 không có nghĩa game không sử dụng WebGL/Unity.

Trang chủ có bộ sưu tập ba game cùng liên kết mở toàn bộ danh mục. Tuyến `/[locale]/demo` cũ chuyển sang danh mục Y8, không còn render bộ sưu tập FreeToGame. Danh mục có tìm theo tên, sáu thể loại, lọc HTML5/WebGL, số kết quả và trạng thái rỗng. Các bộ lọc kết hợp bằng query string, có thể chia sẻ và xóa bộ lọc. Neon Jump cần bàn phím; không coi mọi game trong danh mục là tương thích cảm ứng.

Đây là demo nhúng từ bên ngoài. Không tạo bản ghi game, thư viện, lượt chơi, đánh giá hoặc nhà phát triển giả trong PostgreSQL. Không kiểm chứng thay cho luồng upload HTML5 tự host, ClamAV/moderation/gateway hay Google Drive.

## Chạy và cập nhật dữ liệu

1. `pnpm install --frozen-lockfile --ignore-scripts`, sau đó `pnpm dev`.
2. Mở `http://127.0.0.1:3000/vi/demo/html5`. Trang `/vi/demo` và bookmark `/vi/demo/freetogame-<id>` tự chuyển tới mục này. Tương tự với tiếng Anh.
3. Chọn game rồi bấm **Chơi game**. Game có thể hỏi chọn **Local Save / Play** để chơi khách, không cần đăng nhập Y8. Quảng cáo Y8 có nút đóng riêng khi khả dụng.
4. **Dừng game** gỡ iframe, trả focus về nút Chơi. Chuyển sang game khác tải document mới để áp dụng CSP tương ứng.

Refresh chủ động: `python scripts/import-y8-demo.py`. Script gọi duy nhất một trang publisher, timeout 30 giây, đọc tối đa 2 MB; không crawl toàn bộ catalog. Chỉ nhận 12 slug cố định, nguồn HTTPS, thumbnail CDN đúng mẫu và kích thước hợp lệ. Thiếu/duplicate game, nguồn đổi mã nhúng hoặc trả challenge thì fail và giữ snapshot cũ. Đầu ra: `apps/web/src/data/y8-demo.json`; review diff trước commit. Không chạy crawler trong build, request web hay cron. Muốn thêm game phải kiểm tra mã nhúng chính thức, thêm slug/thể loại/mô tả vi/en rồi chơi thử trước khi đưa vào snapshot.

## Ranh giới bảo mật và vận hành

- Parent GAVIX chỉ tạo iframe sau thao tác Chơi; không preload game. Thumbnail qua Next Image với một CDN/path allowlist hẹp và giới hạn cache hiện có.
- iframe ngoài origin: `https://y8.com/embed/<slug>` có thể chuyển tới `https://www.y8.com/embed/<slug>` rồi `https://vi.y8.com/embed/<slug>` trong phiên Y8 tiếng Việt, độc lập với locale của GAVIX. Build và asset chạy từ Y8, không đi qua VPS GAVIX. Kết nối/hiệu năng vẫn phụ thuộc Y8, quảng cáo và thiết bị người chơi.
- `sandbox="allow-scripts allow-same-origin"`: cần origin storage của provider để game hoạt động. Origin Y8 khác hẳn GAVIX; không áp dụng ngoại lệ này cho game upload của người dùng. Không cấp popup, top navigation, form submission, downloads, camera, mic, location, payment hoặc clipboard. Không thêm bridge `postMessage`, không chuyển session/token GAVIX.
- `referrerPolicy="no-referrer"`; không hứa ẩn IP hoặc chặn toàn bộ tracking của provider. UI báo trước về quảng cáo/cookie/storage khi bấm Chơi. Các frame con của Y8 có chính sách và tài nguyên riêng; CSP của parent không phải network allowlist cho toàn bộ game bên ngoài.
- `proxy.ts` chỉ thêm ba URL embed cụ thể (`y8.com`, `www.y8.com`, `vi.y8.com`) vào response CSP của đúng trang game được duyệt. HTTP response trang account/admin/catalog không thêm Y8. Không dùng wildcard subdomain hoặc cho phép toàn bộ origin. Catalog và liên kết đổi game dùng document navigation để CSP mới có hiệu lực; client-side navigation thông thường không cập nhật CSP của document hiện tại.
- Không dùng `iframe.onload` làm bằng chứng game chạy: status chỉ hướng dẫn đợi màn hình game từ Y8 rồi bấm Play. Cross-origin không cho parent đọc nội dung game hay xác nhận lỗi nội bộ. Có lời nhắc mở trang nguồn và nút dừng/thử lại.
- Khung scale theo kích thước gốc do Y8 cung cấp và tối đa 75dvh để hạn chế cắt mất phần điều khiển. Không giả lập giới hạn cứng CPU/RAM cho iframe. Dừng gỡ browsing context nhưng không hứa xóa cache/storage/service worker mà provider đã đăng ký.
- Không thêm dependency, secret, migration, API hay thay đổi backend. Chơi khách không phụ thuộc tài khoản GAVIX; local không chạy BE thì `/api/v1/auth/session` sẽ báo 500, cần phân biệt với lỗi game.

Tài liệu nền: [Y8 publisher catalog](https://www.y8.com/games_for_your_website), [iframe sandbox và load events trên MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe).

## Bàn giao nhóm

| Owner | Dependency | Deliverable | Acceptance | Trạng thái |
|---|---|---|---|---|
| D1 dangthailinh | Mã nhúng publisher và metadata | Catalog, player, i18n, script import | Game tải sau click; stop gỡ iframe; desktop/mobile; URL lạ bị từ chối | Đã triển khai local, xem nghiệm thu bên dưới |
| D2 nkhanh23 | Không có | Review ranh giới với game upload | Không thay API/DB; không nới scan/moderation/player tự host | Không cần migration/code BE |
| D3 tranvinhmanhhung | D1 + duyệt phát hành | Review CI và smoke trên domain thật khi có yêu cầu deploy | Kiểm tra CSP, ads/provider availability và thao tác chơi trên domain thật | Chưa publish/deploy slice này |

## Nghiệm thu ban đầu — 14/11/2026

Ngày 14/11/2026, Edge thật qua Playwright CLI; desktop 1440×1000, mobile emulation 390×844 có touch. CUA không khởi tạo được nên dùng CLI. Máy Windows DPI 125% làm input tự động trong iframe lệch; cấu hình browser QA `--force-device-scale-factor=1` đã khớp tọa độ. Không sửa game hoặc nới sandbox để vượt lỗi này.

| Kiểm tra | Kết quả / bằng chứng local |
|---|---|
| Puppy Match | Vào Level 1 ở chế độ Local Save, bấm xương đúng màu: bộ đếm 0/3 → 1/3. `.local/y8/puppy-played.png` |
| Animal Jigsaw Puzzle | Vào Level 1, đồng hồ 00:03 → 00:32, kéo được mảnh ghép vào bảng. `.local/y8/animal-gameplay.png`, `animal-dragged.png` |
| Block Sort | Chọn/chuyển khối và hoàn thành Level 1, hiện LEVEL CLEAR. `.local/y8/block-played.png` |
| Mobile | Catalog 3 card, scrollWidth = innerWidth = 390; chạm chọn Level 1 Animal Jigsaw, đồng hồ chạy. `.local/y8/mobile-catalog.png`, `mobile-gameplay.png` |
| Start/Stop | Trước click không có iframe; Play tạo 1; Stop về 0 và focus nút Chơi trên desktop, tap Stop về 0 trên mobile |
| Fullscreen | Browser trả `document.fullscreenElement.className = y8-player`; Escape thoát |
| Navigation/CSP | Bấm từ catalog tới game và từ Puppy sang Block Sort tải đúng game; HTTP response từng game chỉ thêm hai URL embed của chính game đó; catalog/login không có Y8 |
| Input không được duyệt | `/vi/demo/html5/not-reviewed` trả 404; unit tests chặn URL/query/fragment/traversal và CSP ngoài route |

Frontend production build được chạy local tại port 3100; mobile cũng kiểm trên dev port 3000. Không chạy BE local, không mock đăng nhập: auth session endpoint trả 500 vì backend chưa chạy. Provider có cảnh báo cookie tracking, lỗi đăng nhập khách/SDK và `document.domain` bị sandbox chặn; gameplay khách vẫn đạt như bảng trên. Không tuyên bố console sạch, OAuth Y8 online-save hoạt động hay toàn bộ game Y8 tương thích. Chưa kiểm Safari/iOS thật, lưu tiến độ qua phiên mới, tải đồng thời hay production domain.

Lệnh đã đạt: `pnpm contracts:check`, FE lint/typecheck/build, 32 tests Vitest, `pnpm audit --prod --audit-level high` (không có lỗ hổng đã biết). Python: 17 tests discovered, 11 pass và 6 PostgreSQL integration tests skipped vì không bật môi trường DB cách ly; 2 tests importer mới pass. Backend không đổi và không chạy lại Java/PostgreSQL suite trong slice này.

Artifact QA trong `.local/y8/` được gitignore; chỉ commit snapshot metadata, source, tests và tài liệu. Nhánh `codex/y8-html5-demo` bắt đầu từ `origin/main` tại `b79658c`. Chưa push hoặc deploy slice này.

## Nghiệm thu mở rộng — 15/11/2026

Tiếp tục nhánh `codex/y8-html5-demo` sau merge `36114d1`. Import lại thành công 12 mã nhúng chính thức. Kiểm bằng Edge thật với Playwright CLI, profile QA riêng, desktop 1440×1000 và mobile emulation 390×844 có touch. Bảng dưới là thao tác mới quan sát trong khung GAVIX tại port 3000; ba game ban đầu giữ kết quả ngày 14/11, không giả định đã chơi lại ngày 15/11.

| Game mới | Kết quả quan sát | Bằng chứng trong `.local/y8/` |
|---|---|---|
| World Flags Quiz | Chạm đáp án Ecuador trên mobile; game hiện CORRECT | `flags-mobile-result.png` |
| Neon Jump | Vào Level 1, Space/ArrowRight điều khiển nhân vật; sửa hướng dẫn vi/en cho bàn phím | `neon-started.png`, `neon-played.png` |
| Solitaire Hawaiian | Lật chồng bài, MOVES 0 → 1 | `solitaire-ready.png`, `solitaire-played.png` |
| Ping Pong 3d | Chọn Easy, bóng chạy và kéo vợt từ giữa sang trái | `pingpong-gameplay.png`, `pingpong-paddle.png` |
| Car Push Driving | Vào Level 1, thao tác kéo; xe rời vạch xuất phát | `car-gameplay.png`, `car-driven.png` |
| Word Connect | Kéo ORANGE đổi chỗ PIG; nhóm FRUITS hoàn thành, 0/7 → 1/7 | `word-board.png`, `word-matched.png` |
| Diary Maggie: Smoothie Craze | Mobile: Local Save, chọn nguyên liệu theo hướng dẫn rồi chạm máy xay; nguyên liệu xuất hiện trong cối | `maggie-select-mango.png`, `maggie-added.png` |
| Lexi Desert Glow | Mobile: Local Save, chạm đổi tóc dài sáng màu sang tóc ngắn tối màu | `lexi-gameplay.png`, `lexi-hair-changed.png` |
| Snake Rush 3d | Local Save, kéo để bắt đầu; đường chạy và thanh tiến độ chuyển động | `snake-menu.png`, `snake-played.png` |

Word Connect là trò nhóm bốn từ cùng chủ đề, không phải nối chữ cái; đã sửa mô tả và hướng dẫn cả hai ngôn ngữ. Không sửa game, tắt quảng cáo hay nới sandbox để đạt kiểm thử.

Kiểm tra giao diện/hành vi:

- Tìm PUPPY + HTML5 ra một game; thêm Thể thao giữ query và ra trạng thái rỗng. HTTP kiểm bộ lọc kết hợp, query lặp/không hợp lệ, vi/en và reset URL.
- Catalog 12 card, không có iframe trước click; `scrollWidth === innerWidth` tại 320 và 390. Kiểm thêm các breakpoint desktop/tablet trong bản production local.
- Nút Dừng gỡ iframe và trả focus nút Chơi; mobile tap Dừng về 0 iframe. Toàn màn hình trả `fullscreenElement.className = y8-player`; Escape thoát.
- Bản production local tại port 3100: 33 kiểm tra HTTP đạt, gồm 24 trang game vi/en, catalog/bộ lọc, home entry points, 404 và CSP. Mỗi trang game chỉ cho phép hai URL Y8 của đúng slug; catalog, home, login và ID lạ không mở Y8. Không có iframe trong HTML trước bấm Chơi. Bằng chứng: `http-production-20261115.json`.
- Bấm World Flags Quiz từ bộ sưu tập trang chủ production tải document game rồi nút Chơi tạo đúng iframe. Bằng chứng trang chủ: `home-collection.png`.

Kiểm tra mã đạt: `pnpm lint`, `pnpm typecheck`, `pnpm test` (44 tests, 14 files), `pnpm contracts:check`, `pnpm build`, `python -m unittest scripts/tests/test_y8_import.py` (2 tests), `git diff --check`. Không đổi backend/contract/migration/dependency; không chạy lại Java/PostgreSQL hoặc dependency audit trong lần mở rộng này.

Giới hạn: backend local chưa chạy, auth và catalog cộng đồng báo lỗi kết nối/500; đây không phải kiểm thử tài khoản hay dữ liệu cộng đồng. Y8 có quảng cáo, cookie/SDK warnings và một số request lỗi; các thao tác trong bảng vẫn đạt. Chưa kiểm hoàn thành toàn bộ màn, mọi game trên điện thoại, Safari/iOS thật, online-save, khả năng lưu qua phiên mới, tải đồng thời hoặc domain production. Chưa push/deploy bản mở rộng. Xem [change log](CHANGES_Y8_CATALOG_2026-11-15.md).

## Sửa điều hướng danh mục cũ — 15/11/2026

Sau bản mở rộng, `/demo` vẫn render FreeToGame và toolbar trên Y8 vẫn gửi tìm kiếm/thể loại về tuyến đó. Đã tái hiện đúng Palia, Flyff, PUBG và Genshin trong ảnh người dùng; đây là lỗi nối route, không phải cache trình duyệt.

Đã chuyển `/[locale]/demo` và bookmark `freetogame-<id>` về catalog Y8. Query tìm kiếm và bộ lọc Y8 hợp lệ được giữ; `genre=puzzle` cũ được đổi sang `category=puzzle`, bộ lọc PC/AI/sort không áp dụng được bỏ. Toolbar trong catalog/trang game Y8 dùng tìm kiếm và sáu thể loại Y8. Lối vào demo ở trang chủ và liên kết Chơi trên trình duyệt của toolbar mở catalog Y8. Danh mục cộng đồng tại trang chủ vẫn dùng API thật.

Regression HTTP mới `python scripts/verify-y8-navigation.py http://127.0.0.1:3100`: 3 tests, trước sửa có 7 subtest thất bại, sau sửa đạt cả dev và production local. Kiểm thêm 33 HTTP checks về các trang game, CSP, lọc và iframe chưa tải. 44 tests Vitest, lint, typecheck, build và contract check đạt. Browser Edge desktop 1440×1000: từ trang chủ mở 12 game, tìm WORD ra Word Connect, menu Thể thao ra Ping Pong 3d. Mobile emulation 390×844: bookmark game cũ tiếng Anh chuyển tới 12 game Y8, tìm NEON ra Neon Jump, không tràn ngang. Không chơi lại toàn bộ game trong lần sửa điều hướng này.

Bản local port 3100 đã được build và khởi động lại. Bằng chứng `.local/y8/navigation-desktop.png`, `navigation-mobile.png`. Backend local vẫn chưa chạy; auth session trả 500 riêng biệt. Chưa push/deploy. Xem [change log sửa điều hướng](CHANGES_Y8_NAVIGATION_2026-11-15.md).
