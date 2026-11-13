# Danh mục game demo — 13/11/2026

## Mục đích và cách xem

Owner D1 (`dangthailinh`); D2 review ranh giới dữ liệu; D3 review trước khi triển khai. Nhánh `codex/public-game-demo`, dựa trên `origin/main` ở commit `2077425`. Hai tài liệu Turnstile/password đang sửa từ việc trước không thuộc thay đổi này.

Chạy `pnpm dev` tại root rồi mở:

- `http://127.0.0.1:3000/vi/demo` — danh mục mẫu tiếng Việt.
- `http://127.0.0.1:3000/en/demo` — danh mục mẫu tiếng Anh.
- `http://127.0.0.1:3000/vi/demo/freetogame-3` — trang game Warframe mẫu.
- Trang chủ thật có liên kết **Xem giao diện với game mẫu**. Link **Về game cộng đồng** thoát demo.

## Chọn nguồn API

| Nguồn chính thức | Đặc điểm đã kiểm tra | Quyết định |
|---|---|---|
| [FreeToGame](https://www.freetogame.com/api-doc) | Không cần API key; metadata, ảnh bìa, screenshot, PC/browser; yêu cầu attribution có hyperlink; tránh vượt 10 request/giây | Dùng cho 12 game mẫu |
| [GamerPower](https://www.gamerpower.com/api-read) | Không cần key; thông tin giveaway game/loot/beta; attribution; tối đa 10 request/giây | Phù hợp khu giveaway tương lai; không dùng ưu đãi có hạn để giả lập danh mục cố định |

API đã gọi: `GET https://www.freetogame.com/api/game?id={id}`. Mỗi game lưu source ID, URL nguồn, tên tác giả/phát hành, ngày phát hành, genre, thumbnail, tối đa 4 screenshot. Snapshot có `fetchedAt`; không giả rằng dữ liệu luôn mới. Metadata giữ nguyên tiếng Anh, UI có vi/en. Free-to-play là mô hình của nguồn, không phải lời hứa toàn bộ nội dung trong game đều miễn phí.

Chọn 9 game Windows và 3 browser: Warframe, Genshin Impact, PUBG: BATTLEGROUNDS, Guild Wars 2, Palia, Brawlhalla, Fall Guys, World of Tanks, Albion Online, Forge of Empires, Elvenar, Flyff Universe. Categories GAVIX là ánh xạ biên tập để thử UI; `genre` gốc vẫn hiển thị. Hai game xây dựng/chiến thuật Forge of Empires và Elvenar nằm trong nhóm Mô phỏng của demo. Nhóm Giải đố có trạng thái trống; nhóm AI trống có giải thích vì nguồn không xác minh AI provenance.

## Thay đổi

- Route `/{locale}/demo` dùng chung `Storefront`, toolbar, sidebar và các bộ lọc với giao diện thật. Các khối nội dung demo được truyền từ route; không gọi API game thật hoặc dùng fallback demo khi API thật lỗi.
- Carousel 5 game, chuyển bằng nút/dấu chấm; không tự chạy. Card game, hàng danh mục, tìm theo tên/genre/developer/mô tả; lọc kết hợp category/platform; sắp xếp ngày phát hành ở tab Mới phát hành.
- Route `/{locale}/demo/{id}` có gallery bằng nút bàn phím, metadata và link **Xem trên FreeToGame** mở tab mới. ID không tồn tại trả 404.
- Nhãn DEMO UI, link nguồn và ghi chú sở hữu ảnh. Không có nút chơi/tải build GAVIX, mua, review hay lưu thư viện giả. Không nhúng hoặc thực thi game bên ngoài.
- Ảnh dùng Next Image, kích thước giữ ổn định, lazy load phần dưới, có fallback khi ảnh lỗi. `remotePatterns` chỉ cho HTTPS `www.freetogame.com/g/**`, không query string. Giữ CSP hiện tại; browser tải ảnh từ image endpoint cùng origin.
- Không thêm dependency, API contract, backend, seed DB hay migration. Không đổi đăng nhập và cấu hình production.

## Cập nhật dữ liệu

```powershell
pnpm demo:refresh
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```

`scripts/refresh-demo-games.mjs` gọi tuần tự, timeout 20 giây/request, nghỉ 150 ms giữa request, kiểm tra status/content type/ID/platform/text và URL nguồn. Chỉ thay snapshot khi cả 12 game đã tải thành công. Sửa `selection` nếu muốn đổi danh sách; review diff JSON sau mỗi lần refresh. Lệnh này không tự chạy trong dev/build/CI và không lưu secret. Snapshot dữ liệu UI công khai được version control theo yêu cầu mock dữ liệu; các fixture vận hành/DB vẫn không commit.

Metadata render từ snapshot nên không phụ thuộc CORS/rate limit lúc xem trang. Ảnh vẫn cần upstream ở lần tải đầu; image optimizer dùng CPU/cache của web service. Chưa benchmark tải đồng thời; dữ liệu demo không phải bằng chứng năng lực phục vụ game thật.

## File cho người sửa tiếp

| File | Trách nhiệm |
|---|---|
| `scripts/refresh-demo-games.mjs` | Chọn game, fetch và validate nguồn |
| `apps/web/src/data/freetogame-demo.json` | Snapshot công khai |
| `apps/web/src/lib/demo-games.ts` | Đọc, lookup, lọc/sort dữ liệu |
| `apps/web/src/lib/demo-i18n.ts` | Strings vi/en |
| `apps/web/src/components/demo-*.tsx` | Carousel, ảnh/fallback, catalog, gallery |
| `apps/web/src/app/[locale]/demo/` | Routes preview và chi tiết |
| `apps/web/src/app/styles/demo.css` | CSS riêng của demo |

## Kiểm chứng

- `pnpm test`: 13 tests / 5 files pass; gồm lọc kết hợp, search không phân biệt hoa/thường, trạng thái rỗng, AI không bị gán giả, sort không mutate snapshot và URL ảnh có allowlist.
- `pnpm lint`, `pnpm typecheck`, `pnpm contracts:check`, `pnpm build`: pass.
- Kiểm tra browser production build local: carousel Warframe → Genshin Impact, tìm WARFRAME trả 1 game, browser filter trả đúng Forge of Empires/Elvenar/Flyff Universe; mở chi tiết và dùng Enter đổi screenshot.
- Browser desktop 1440px, tablet 768px, mobile 390px và 320px: không tràn ngang. Kiểm tra trực quan desktop/mobile; ảnh tải thành công, không ảnh hỏng trong lần quan sát. Chuyển menu mobile sang English giữ route demo, UI và thuộc tính `lang` đổi sang `en`.
- Tab AI trả 0 game và giải thích thiếu provenance; xóa bộ lọc về 12 game. HTTP: `/vi/demo`, `/en/demo`, chi tiết hợp lệ và trang chủ thật trả 200; ID demo không tồn tại trả 404; trang chủ thật không chứa danh mục demo. Demo kế thừa `noindex`.
- Bằng chứng local: `.local/demo-ui/desktop-1440.png`, `.local/demo-ui/mobile-390.png` (ignored, không commit). Không thay đổi login/session hoặc nghiệm thu auth/backend trong slice này.
- Backend local `127.0.0.1:8080` không chạy, nên log Next có `ECONNREFUSED` cho session API có sẵn. Danh mục demo hoạt động độc lập; đây không phải bằng chứng đăng nhập hay các thao tác cần backend đã pass. Sau kiểm tra production build, chạy `pnpm dev` để chủ dự án tiếp tục xem preview local.

## Tự review

- Đã sửa thứ tự mặc định của danh mục để khớp tab Mới phát hành đang được chọn, vẫn giữ danh sách carousel do biên tập chọn riêng.
- Snapshot không chứa secrets, tài khoản hoặc dữ liệu của người dùng; không đưa game mẫu vào `ReleasePage`/API thật.
- ID có namespace `freetogame-`, không thể dẫn nhầm vào `/games/{uuid}`. Metadata render bằng React text, không dùng HTML từ nguồn; link ngoài có `noopener noreferrer`.
- Không thêm fetch API bên thứ ba theo từng người xem. Cache ảnh là điểm còn phụ thuộc hạ tầng; chưa tuyên bố kiểm thử tải/ảnh offline hoặc gameplay.

## Trạng thái bàn giao

| Task | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| DEMO01 | D1 | API công khai có attribution | Snapshot + refresh script | 12 game hợp lệ, URL kiểm tra, không key/DB | DONE |
| DEMO02 | D1 | DEMO01 | Storefront + chi tiết vi/en | Có nhãn demo, filter/search/gallery, giữ dữ liệu thật riêng | DONE |
| DEMO03 | D1 | DEMO02 | Browser + checks | Responsive, không hỏng ảnh trong quan sát, checks xanh | DONE local |
| DEMO04 | D3 | Chủ dự án yêu cầu push/deploy | Review/CI và bản deploy | Kiểm đúng head, source attribution, nghiệm thu server | IN PROGRESS — PR #15 |

Rollback: bỏ link demo và routes/components/data của slice. Không có dữ liệu database hoặc migration cần hoàn tác. Trạng thái ở lần nghiệm thu local là chưa deploy; ngày 13/11 chủ dự án đã yêu cầu push/deploy, xem [PR #15](https://github.com/dangthailinh/gavix/pull/15) và lịch sử Home Server để xác định release thực tế.

## Review trước phát hành: image cache trên filesystem chỉ đọc

Production chạy web với `read_only: true` và `/tmp` tmpfs 32 MiB. Image optimizer mặc định ghi `.next/cache/images`, nên image build trước đó không có đường ghi cache phù hợp. Dockerfile web nay tạo symlink `.next/cache -> /tmp`; giữ root chỉ đọc, non-root user và không cần chỉnh ENV/Compose đang cài trên Home Server.

`images.maximumDiskCacheSize` giới hạn LRU cache ảnh 16 MiB, để lại phần còn lại của tmpfs cho xử lý tạm. Đây là cache mất khi restart, không phải dữ liệu người dùng. Cơ chế giới hạn/eviction theo [Next.js Image documentation](https://nextjs.org/docs/app/api-reference/components/image#maximumdiskcachesize), đã đối chiếu với phiên bản Next cài trong repo.

`scripts/smoke-server.mjs` nay request ảnh logo local qua optimizer, kiểm HTTP/MIME/bytes và xác minh file cache thực sự xuất hiện dưới `/tmp` trong container server. Kiểm tra này không phụ thuộc FreeToGame hay nới filesystem. CI của PR/main là bằng chứng container; sau deploy vẫn cần mở ảnh game thực qua browser.
