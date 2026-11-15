# Progression — 15/11/2026

Phạm vi HTML5 + PC trong báo cáo dưới đây là lịch sử triển khai ban đầu. Sau đó chủ dự án tạm hoãn PC và chỉ theo dõi game web; trạng thái hiện hành ở [change log web-only](CHANGES_PROGRESSION_WEB_ONLY_2026-11-15.md) và PROGRESSION_API.md (contract 0.8.1).

Owner D2, UI D1, CI D3; canonical contract requires D1/D2 review. Branch `codex/profile-api`, base `b79658c`. Chủ dự án đã yêu cầu triển khai bốn tính năng trước đây hoãn, chốt hỗ trợ cả HTML5 và game PC qua SDK/server, rồi yêu cầu merge main và theo dõi CI/CD. Không triển khai production hoặc khởi động lại local stack của người dùng.

## Thay đổi

- API thành tích, XP/cấp độ, huy hiệu hoàn thành/trưng bày và giờ chơi: module `com.gavix.progression`, boundary `ProgressionGames` và `SessionPresence`. Danh mục owner-only, If-Match, công bố bất biến; key server trả một lần, hash trong DB, rotate/revoke. Session browser-bound hoặc server-bound, mã player dùng một lần, heartbeat tuần tự, không cộng bù offline/hidden, một đồng hồ mỗi tài khoản.
- HTML5 nhận sự kiện qua game server trên cùng phiên WEB; server không được tự chạy đồng hồ thứ hai. Spring Session reference thu hồi quyền khi logout/expiry. PC dùng API stateless bearer, không tin userId/XP/elapsed từ client; từ chối Origin/Cookie ở channel server. XP/badge chống trùng bằng transaction + constraint.
- Mặc định PRIVATE cho progression/playtime, outer profile/friend/block/moderation áp dụng trước phân trang. Khi giấu giờ chơi, timestamp/cursor cũng dùng tiến độ thành tích thay vì heartbeat. API không dựng số giờ hoặc thành tích lịch sử.
- UI: summary XP/level/trophy, game rows/progress/last-played, locked/unlocked/secret achievements, badges/showcase, privacy, active sessions; HTML5 tracking và PC link code; Studio catalog/key controls. vi/en, responsive CSS, giữ brand GAVIX. Tham khảo trực tiếp tài liệu và trang chính thức Steam/Epic, xem PROGRESSION_API.md.
- SDK Node không dependency tại `sdk/game-server`, type dựa vào canonical generated contract, ví dụ server và HTTP harness. CI thêm kiểm thử SDK. Contract 0.8.0, generated TypeScript; không đổi toolchain hoặc dependency lock.

## Migration/config/rollback

Migration duy nhất mới của progression: `db/upgrade/V202611150001__game_progression.sql`. Profile migration 14/11 nằm cùng nhánh do chưa merge. Không sửa initializer/migration đã chia sẻ. Cả auth initializer và legacy-ui được kiểm tra bảo toàn user/settings/defaults. Không nâng DB local khi stack của người dùng đang tắt. Rollback giữ schema/XP/earned history và chặn routes unsupported; xem MIGRATIONS.md.

Không cần credentials mới để ứng dụng boot. Creator chủ động tạo per-game secret trên Studio. Ghi giờ HTML5 đòi hỏi game đã publish, html_ready và gateway được cấu hình như trước. Không bỏ scan/isolation hoặc thêm mock login.

## Kiểm chứng hiện có

- Java 21 / PostgreSQL 18.6 Testcontainers: backend verify **203/203 pass**, không skip. Có 20 progression integration tests: PC + HTML5, event race/retry, liveness/pause/midnight, immutable catalog, expired/replayed code, revoked key/account/browser session, privacy/block/moderation, cursor/hidden fields, migrations hai lịch sử và regression cũ.
- Frontend Node 24.18.0: TypeScript, ESLint, Vitest **38/38**, production build pass. SDK Node **4/4**, Swagger JS **6/6**, contract generation pass. `apps/web/next-env.d.ts` giữ nguyên hash riêng của chủ dự án.
- HTTP thật trên disposable ProfileBrowserHarness: password/session/CSRF → Studio catalog/key → player code → Node SDK exchange/heartbeat/event retry → đúng **1.250 XP, 1 badge** → end. Không dùng DB/account cá nhân; Turnstile được thay chỉ ở test source. Đây không phải nghiệm thu một game PC bên thứ ba đã tích hợp.
- Một lượt verify đầu có hai test HTML5 trả 401 vì test đưa MockHttpSession vào Spring Session JDBC; đã đổi fixture sang cookie session thật và chạy lại pass, không nới lỏng runtime authentication.
- Frontend QA cổng 3100 bị automatic review chặn **trước khi chạy** (`blocked by policy`), không retry. `scripts/progression-ui-qa.py` đã chuẩn bị nhưng **chưa chạy**. Kiểm tra visual/interaction của progression mới chưa được xác nhận; đã hỏi quyền bật tạm môi trường kiểm thử riêng. Browser evidence trước đó thuộc profile/social, không được tính thay cho progression.
- Disposable API/harness đã dừng sau HTTP test. Local web/API/gateway/scanner/PostgreSQL của người dùng vẫn tắt. Không có deployment production.

## Giới hạn

Level formula là luật GAVIX, không giả danh Steam/Epic. Chỉ completion badge, chưa có trading/card/inventory. Không nhập lịch sử offline, không chứng minh chống cheat client hoặc xác nhận live third-party PC SDK adoption. Shared rate limiter và retention/soak ở quy mô nhiều replica vẫn là việc vận hành tiếp theo.

Review/CI/merge trạng thái sẽ được cập nhật sau kiểm chứng và quyền chạy browser được giải quyết; chưa ghi nhận merge hoặc CI pass khi chưa quan sát kết quả.
