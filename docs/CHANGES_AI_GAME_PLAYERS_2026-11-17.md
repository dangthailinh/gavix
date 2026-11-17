# AI game players — 2026-11-17

Yêu cầu: chơi trong GAVIX, ghi công tác giả thay cho website tổng hợp; thêm nút **Mở trang web** mở URL game gốc trong tab riêng. Tiếp tục công khai đủ 136 metadata theo quyết định trước.

## Thay đổi

- Tách `embed_url` khỏi `play_url` để giữ khóa chống trùng và URL website tác giả. Policy/CSP chỉ cấp origin player trên trang game.
- Resolver nhận diện iframe `game_drop` được tác giả itch.io công bố và dùng wrapper `https://itch.io/embed-upload/{uploadId}`. CDN trực tiếp chuyển về itch.io trong browser; wrapper là cách nhúng hoạt động. Backend chỉ đọc trang tác giả và kiểm tra CDN được robots cho phép, không crawl `/embed-upload/`; endpoint này chỉ được mở bằng iframe người chơi. Không lấy iframe quảng cáo, URL tùy ý hoặc mã script để chạy trên server.
- Retry HTTP 202/408/425/500/502/504 qua job có giới hạn 3 lần. Không coi header thành công là đã kiểm chứng gameplay.
- Hai migration mới `V202611170001` (cột player), `V202611170002` (6 wrapper itch.io + khôi phục Thoon Run từ kiểm tra trình duyệt). Không sửa migration cũ, không đổi visibility/HIDDEN hoặc đè kiểm tra mới hơn. Không lưu binary game.
- Bỏ ghi nguồn TryAIgame/AI8Games và bộ lọc website tổng hợp khỏi UI công khai. Creator link dùng `creatorUrl`; publisher fallback không được giả làm tác giả. Thêm nút Mở trang web riêng bên dưới player, giữ Chơi/Thử lại/Dừng/Toàn màn hình.
- `scripts/ai-games-local.py recheck-unavailable` chạy lại kiểm tra trong database local được chỉ định; thêm lựa chọn container local. Không bật đồng bộ tự động.

## Phạm vi thực tế và giới hạn

136 game vẫn công khai; sau bản sửa có 91 bản ghi đủ điều kiện mở player (29 đã kiểm thử trước + 62 candidate), 45 vẫn chưa đủ điều kiện nhúng. Đây không phải tuyên bố 91 game đã kiểm thử đầy đủ gameplay. Đã rà toàn bộ 52 game lỗi/chặn trước đó và dùng Chrome đọc trang công khai của 33 game chặn còn lại. Player phụ của Claude, Thinklet, Mindblown vẫn giới hạn frame-ancestors; một số nguồn cần challenge/login hoặc không truy cập được. Không bỏ header nguồn, không giải challenge, không tự tạo game thay thế. **Chưa đạt yêu cầu tất cả 136 game chơi ngay trong GAVIX**; phần còn lại cần bản HTML5 được phép host hoặc thay đổi cấu hình nhúng của tác giả.

## Kiểm chứng

- Frontend lint/typecheck, 52 tests/15 files, contract check, production build pass.
- Backend AI/discovery: 29 tests, 0 failure/error, 1 opt-in live test skipped; migration bổ sung 3 tests pass.
- Impeccable detector không có finding. Hallmark: 0 FAIL, 18 REFLEX spacing và 2 WARN của hệ thống có sẵn; giữ tokens/spacing/motion đã chốt, không thiết kế lại. Các detector render/motion của skill không chạy; browser dùng Direct Python Playwright theo AGENTS.md.
- Direct Python Playwright: discovery desktop/mobile pass 59 checks. Thoon Run desktop: Start chuyển vào PORTER 7/STAND CLEAR, canvas xuất hiện, không JS error; stop/retry/fullscreen pass. Sáu wrapper itch.io render màn hình game trên desktop/mobile, không coi iframe load là gameplay pass. CI và lượt tương tác còn lại được ghi trong PR. Bằng chứng local ở `.local/ai-games-play-fix` và `.local/ai-games-discovery-qa` (không commit).

Rollback: tắt `GAVIX_AI_GAMES_ENABLED` hoặc dùng image cũ, giữ metadata/audit/cột mới; không down migration. Không deploy production thủ công trong lượt này.
