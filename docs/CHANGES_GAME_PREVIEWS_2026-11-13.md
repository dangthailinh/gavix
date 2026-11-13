# GAVIX — Trang trí thể loại và xem nhanh game

Ngày: 13/11/2026. Owner D1 (`dangthailinh`). Tiếp nối commit `9ff01cd` trên nhánh local `codex/epic-discovery-filters`. Slice này chưa push/deploy.

## Hành vi mới

- Thể loại có ảnh nền, lớp phủ tối, biểu tượng và nhãn trắng theo ảnh tham khảo Steam. Hành động/Phiêu lưu/Casual/Mô phỏng dùng ảnh đúng game trong snapshot trên trang demo; Giải đố dùng họa tiết vì chưa có game mẫu đúng thể loại. Trang cộng đồng dùng trang trí trung tính, giữ đúng dữ liệu thật.
- Hàng “Từ những nhà sáng tạo” gồm Warframe, Genshin Impact, Palia, Forge of Empires cùng thông tin developer từ snapshot. “Xem game” lọc theo developer ở trang demo; chữ viết tắt là avatar trang trí, không phải logo chính thức hay tài khoản creator đã xác minh trên GAVIX.
- Rê chuột 280 ms lên hero, hàng game, bộ sưu tập hoặc thẻ nhà phát triển mở một panel xem nhanh: ảnh/video, tên, ngày phát hành, mô tả nguồn, nhà phát triển, nền tảng, thể loại và link chi tiết.
- Có thể di chuột từ thẻ sang panel để đọc/thao tác; độ trễ đóng 180 ms. Khi rời cả hai vùng, panel hover đóng. Panel mở chủ động bằng nút mắt giữ nguyên để người dùng đọc, đóng bằng nút X, Escape hoặc bấm ngoài.
- Nút mắt hoạt động bằng bàn phím và luôn hiện trên thiết bị cảm ứng. Mở chủ động đưa focus vào nút đóng; Escape/nút đóng trả focus về nút mắt. Panel không khóa focus như modal.
- Cuộn trang, đổi kích thước, chuyển tab nền, chuyển query hoặc rời trang đều đóng preview, hủy timer và gỡ nguồn media. Cuộn bên trong panel vẫn đọc được nội dung.

## Video mẫu và tài nguyên

Hiện chỉ Warframe có video đã xác minh từ [homepage chính thức của Digital Extremes](https://www.warframe.com/en), lưu URL/nguồn/credit trong `apps/web/src/lib/game-preview.ts`. Đó là video giới thiệu đang dùng trên homepage, không phải bản build game. Các game khác giữ ảnh và mô tả; không tạo trailer giả cho game chưa có nguồn.

Nguồn MP4 được kiểm tra ngày 13/11/2026: HTTP 200, `video/mp4`, 14.303.124 bytes. Trình duyệt đã giải mã 1920×1080, `readyState=4`, `currentTime` tăng và `muted=true`. URL có thể đổi ở phía publisher; UI có fallback ảnh khi lỗi.

- Video tải trực tiếp từ CDN nguồn, không truyền qua VPS/Next image optimizer và không sao chép binary vào Git.
- Không render video trên trang trước khi mở preview. Chỉ một panel/video hoạt động tại một thời điểm.
- `preload="none"`, `muted`, `playsInline`; chỉ gán `src` khi được phép autoplay hoặc người dùng bấm phát. Desktop hover tự phát khi con trỏ chính hỗ trợ hover, không bật reduced motion và không bật `Save-Data`.
- Mobile, reduced motion và mở bằng nút xem nhanh dùng ảnh trước, bấm nút phát để tải. Có nút pause/play. Nếu trình duyệt chặn autoplay, nút phát vẫn khả dụng theo [hướng dẫn MDN](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay).
- Cleanup pause, xóa src và gọi load để hủy tải. Có khôi phục src trước play nhằm xử lý việc React Strict Mode chạy lại effect trong dev.
- CSP chỉ thêm đúng URL video tĩnh vào `media-src` trên `/vi/demo`, `/en/demo` và các route con. Các route thật/auth giữ `media-src 'self'`; không thêm wildcard vào script/frame/connect policy.

## Module và mở rộng

| Module dưới `apps/web/src/` | Trách nhiệm |
|---|---|
| `components/genre-tiles.tsx` | Thẻ thể loại, ảnh phù hợp và query filter |
| `components/demo-creators.tsx` | Hàng giới thiệu developer từ snapshot |
| `components/game-preview.tsx` | Provider một preview, timer hover, trigger, bàn phím, sự kiện đóng |
| `components/game-preview-panel.tsx` | Vị trí trong viewport, nội dung, focus và link chi tiết |
| `components/game-preview-media.tsx` | Video theo nhu cầu, pause/play, cleanup, ảnh fallback |
| `lib/game-preview.ts` | Video đã duyệt, CSP, điều kiện autoplay và hình học popup |
| `lib/preview-i18n.ts` | Strings vi/en |
| `app/styles/game-preview.css` | Trang trí, panel và responsive |
| `proxy.ts` | Áp dụng media policy theo route |

Đã tích hợp trigger vào `demo-featured`, `demo-discovery`, `demo-catalog`; provider bọc route demo và reset theo query. `storefront` dùng `GenreTiles` và nhận section creators. Không thêm dependency, migration, API backend hoặc upload video ở slice này.

Thêm video mẫu: xác minh URL HTTPS từ publisher, MIME và playback thực tế; thêm mapping theo ID snapshot, kèm sourceUrl/credit. CSP đọc cùng mapping, tránh hai danh sách lệch nhau. Kiểm tra lại kích thước media, autoplay/fallback và quyền sử dụng trước phát hành rộng. Preview cho game người dùng cần D2 bổ sung metadata media đã kiểm duyệt vào OpenAPI trước; không nối URL tùy ý từ input vào mapping này.

## Bằng chứng kiểm thử

- `pnpm lint`, `pnpm typecheck`, `pnpm test`: pass, **19 tests / 7 files**. Có test panel không vượt biên, policy media giới hạn route và điều kiện autoplay cho reduced motion/Save-Data/con trỏ cảm ứng.
- `pnpm build`: pass, gồm kiểm tra TypeScript. Lint/build được chạy lại sau sửa vòng đời video Strict Mode.
- Edge thật: desktop 1440, tablet 1024/768 và mobile 320; chiều rộng document không vượt viewport.
- Video Warframe autoplay tắt tiếng ở hero và thẻ nhà phát triển; khung hình giải mã 1920×1080, thời gian tăng từ khoảng 0,08 lên 3,01 giây; pause/resume hoạt động.
- Rời thẻ: panel và video đều về 0 phần tử. Chuyển qua panel để đọc và thao tác được.
- Bàn phím: Enter mở Genshin; focus tới nút đóng; Escape trả đúng nút mắt. Game không có video không render video.
- Mobile: mở Warframe bằng nút mắt có `src=null`, paused và time=0; bấm phát mới có khung hình, tắt tiếng. Panel vừa 320px, cuộn nội dung khi cần.
- Reduced motion: desktop hover mở thông tin nhưng video vẫn `src=null`, paused và time=0.
- Chặn thử URL video bằng DevTools: UI hiển thị “Video chưa tải được. Đang hiển thị ảnh game.” và gỡ video. Đã bỏ chặn và khôi phục cache sau test.
- List/grid giữ tìm kiếm Warframe và nút xem nhanh; tiếng Anh hiển thị đúng Quick look/Release date/Developer/Platform/View details.
- Tab QA mới không có console error ứng dụng. Một cảnh báo LCP của Next.js xuất hiện khi cùng URL ảnh được dùng ở hero eager và các bản sao lazy; không chuyển toàn bộ ảnh dưới fold sang eager. Lỗi thay đổi độ dài dependency khi hot reload trong lúc sửa effect không tái hiện sau reload.

Ảnh bằng chứng local, Git ignore: `.local/game-previews/desktop-decor.png`, `desktop-hover-video.png`, `mobile-preview.png`. Xem UI tại `http://127.0.0.1:3000/vi/demo` khi dev server chạy.

Giới hạn: Save-Data kiểm bằng unit test điều kiện; chưa kiểm trên mạng mobile thật. API local chưa sẵn sàng ở slice trước, nên không xem kiểm thử demo là nghiệm thu upload/media của game thật hay production. Bản này không có CI/deploy mới.

## Tự review và bàn giao

Đã giữ một video tại một thời điểm, giới hạn nguồn media cụ thể, không tự phát trên cảm ứng/reduced motion, không lẫn dữ liệu demo vào game cộng đồng. Các thay đổi tài liệu tài khoản/Turnstile đang có được giữ nguyên ngoài commit UI.

| Task | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| PREVIEW-01 | D1 | Snapshot và bố cục Epic trước đó | Decor thể loại + developer row | 5 thể loại, 4 developer, links lọc đúng, responsive | Hoàn tất local |
| PREVIEW-02 | D1 | Metadata demo và nguồn video chính thức | Hover/keyboard/touch preview | Nội dung đúng game, một panel, media on-demand, Escape/fallback | Hoàn tất local |
| PREVIEW-03 | D1 | PREVIEW-01/02 | Tests, build, ảnh QA, tài liệu | 19 tests; desktop/mobile; playback thật, policy và error fallback | Hoàn tất local |
| PREVIEW-04 | D2 | Media pipeline/API thật | Contract preview cho release do user đăng | URL/metadata đã scan và duyệt, type sinh từ OpenAPI | Ngoài slice hiện tại |
| PREVIEW-05 | D3 | Yêu cầu phát hành và peer review | CI/PR/deploy, smoke live | CI xanh trên commit phát hành, kiểm lại nguồn video và UI live | Chưa yêu cầu |

Rollback: revert commit preview này để trở về bố cục `9ff01cd`; không có dữ liệu/migration cần khôi phục. Nhánh hiện còn cả hai slice UI local chưa push; cần review theo thứ tự trước khi phát hành.
