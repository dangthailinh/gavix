# Kiểm tra player game gốc — 17/11/2026

Giữ nguyên trò chơi và máy chủ tác giả. GAVIX chỉ mở URL player đã kiểm tra trong iframe; nút **Mở trang web** mở URL chính của tác giả ở tab riêng. Không tải hoặc chỉnh sửa HTML/JS/WASM game, không bỏ header chặn nhúng.

## Kết quả trong nhóm 60 game trước đây chưa xác minh

- **28** đã vào màn chơi và thực hiện tương tác cơ bản trên desktop; trong đó **3** có tương tác thành công bằng cảm ứng mô phỏng.
- **8** gặp chặn nhúng, bắt buộc đăng nhập hoặc không có player công khai.
- **24** còn chưa xác nhận chơi được: tải nặng, lỗi game gốc, yêu cầu hồ sơ/challenge hoặc chưa xác minh điều khiển.
- Cả 60 đã được mở qua GAVIX bằng Chrome desktop và viewport cảm ứng; không coi iframe load/HTTP 200/canvas xuất hiện là pass.
- Đây là kiểm tra khởi động và tương tác cơ bản, không phải toàn bộ gameplay hoặc bảo đảm trên mọi trình duyệt/điện thoại. Thử mobile bằng Chrome với viewport/touch; không dùng điện thoại thật. Các lượt mobile sau dùng Pixel 7 UA.
- 136 mục vẫn được công khai. Kết quả này chỉ nâng mức xác minh nhóm 60; trạng thái hiển thị và nội dung chủ web sửa được giữ nguyên.

## Thay đổi

- Tìm link Play chính thức cùng origin cho Cruising Bones, ChronoCards và Frostfall. Hai game đầu vào đúng player; Frostfall vẫn bị chính máy chủ chặn `frame-ancestors 'self'`.
- Iframe nhận focus sau nút Chơi khi người dùng chưa chọn điều khiển khác; hướng dẫn Esc khi game giữ con trỏ.
- Price the Deal dùng form đặt giá giả lập: chỉ player URL chính xác của game này được thêm `allow-forms`. Đã kiểm tra chuyển từ bid 1 sang 2 trên desktop/touch.
- Hiển thị ghi chú vi/en về điều khiển desktop, màn hình rộng, lỗi khởi động, chưa xác minh và yêu cầu tài khoản/hồ sơ.
- Recheck header không xóa bằng chứng lỗi lồng iframe/login/game gốc hoặc ghi chú thiết bị đã kiểm tra khi URL chưa đổi.
- Migration `V202611170003` chỉ cập nhật metadata của 60 URL. Không thay tên/mô tả/tác giả, không khôi phục game ẩn, không ghi đè kiểm tra mới hơn hoặc target đã đổi. Có audit và replay idempotent.
- Hai script QA đọc catalog và action JSON local; lưu ảnh, DOM, console và thao tác để người kiểm tra đánh giá, không tự duyệt game.

## Xác minh

- Đã hợp nhất storefront main `23da933` và chạy lại production build, kiểm tra các trạng thái blocked/verified/source-error cùng player desktop/mobile: pass.
- Frontend ESLint, TypeScript, Vitest (54 tests / 15 files sau khi hợp nhất main), production build và contract check: pass.
- CSP/policy production local: Cruising Bones và Price the Deal chỉ cấp origin tương ứng; Frostfall trả policy 409, không cấp origin game.
- Browser production local: focus bàn phím, Dừng tháo iframe, Thử lại, Toàn màn hình, link tác giả, không tràn ngang: pass desktop 1440×900/mobile 390×844.
- Backend `mvnw.cmd verify`: 239 tests, 0 failures/errors, 1 skipped (live-source test opt-in `AI_GAMES_LIVE_TESTS`); build pass. Nguồn thật được kiểm tra riêng bằng browser. Migration cuối cùng chạy lại riêng: 4 tests pass, bao gồm target đổi, hidden, newer check và replay.
- Bằng chứng local (không commit screenshot/fixture): `.local/ai-games-audit-60/{baseline,followup1,followup2,followup3,followup4,interactive,production-final,production-interactive,player-focus-production,player-focus-integrated,player-states-integrated}`.
- Lượt `final-interactions` gặp preview local ngừng hoạt động đã loại khỏi đánh giá game; đã khởi động lại và chạy `production-final`.

## Phạm vi từng game

`PASS` = tương tác cơ bản đã quan sát; `BLOCKED` = có trở ngại cụ thể; `UNCONFIRMED` = chưa đủ bằng chứng. Desktop pass không đồng nghĩa hỗ trợ cảm ứng.

| Game | Kết quả | Cảm ứng | Quan sát | Bằng chứng |
|---|---|---|---|---|
| Cruising Bones | PASS | NOT_CONFIRMED | Ride entered race; steering produced 45 km/h, score 215 and 0.06 km. | followup4 |
| IP, PLEASE | PASS | NOT_CONFIRMED | Selected language, advanced intro/newspaper and entered interactive inspection desk. | followup4 |
| Turbo Tails | PASS | NOT_CONFIRMED | Started Grand Prix and accelerated to 53 km/h; lap clock advanced. | interactive |
| OpenMMO | BLOCKED | BLOCKED | Only Google sign-in is offered; no guest gameplay tested. | baseline |
| Roadster Rush | PASS | NOT_CONFIRMED | Space started run; acceleration advanced distance to 209 m and score to 419. | followup3 |
| Happy Farm | UNCONFIRMED | NOT_CONFIRMED | Completed language steps; source asks for unique player profile. No external account/profile created. | followup1 |
| The Little Prince: Among the Stars | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: English On a planet scarcely bigger than a house, there lives a little prince. PREPARING THE SCENE · 21% | followup3 |
| I Would Have Gotten Away With It | PASS | NOT_CONFIRMED | Started haunting, skipped rehearsal, equipped monster mask and moved; BOO/VANISH and $420 trap phase active. | followup4 |
| SCRAPFALL | PASS | NOT_CONFIRMED | Selected Play Cobalt, entered match, moved; match timer 9:37 and team scores 1:3. | production-final |
| Oil Paint | BLOCKED | BLOCKED | Nested patchusercontent player restricts frame-ancestors to https://patch.gg. | baseline |
| INKWAVE | PASS | NOT_CONFIRMED | Dismissed update modal, selected Classic Turf War and Tidewater Plaza, started match and moved; timer 2:49, health 70%, active game HUD; rematch shooting increased points to 33. | production-interactive |
| Almost Surgery | UNCONFIRMED | NOT_CONFIRMED | Original canvas/player rendered; controls or gameplay not conclusively verified after retries. | followup4 |
| Backrooms: Dimension 9 | UNCONFIRMED | NOT_CONFIRMED | Original canvas/player rendered; controls or gameplay not conclusively verified after retries. | followup3 |
| Goblin Hunter 2 | PASS | NOT_CONFIRMED | New game, easy difficulty, skip intro, start; active wave 1/5 with 14 enemies and movement controls. | production-final |
| Emberfall | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: DESTRUCTION · SOLO ET MULTIJOUEUR EMBERFALL UNE GRANDE VILLE. SIX POUVOIRS. CHOISIS TON POUVOIR FEU Boule de feu Lance-flammes Météore EAU Bombe d'eau Jet Raz-de-marée FOUDRE Éclair Arc Orage NÉON Disque Laser Prisme GRAVITÉ Singularité Écrasement Trou noir VENT Canon à air Bourr | followup4 |
| splatpunk | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: 0% INKED SCORE 0 HOME INK Spray 1 Bomb 2 Roller 3 Marker 4 Flamer 5 Extinguisher 6 Glitch 7 Stickers 8 Solvent 9 COLOR Q·E SNAP C ♪ GO! | followup3 |
| Evensong | PASS | NOT_CONFIRMED | Held Enter through intro into boss arena; health loss, character and boss HUD observed; follow-up Begin locator was absent because game already started. | followup4 |
| Show of Hands | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: Show of Hands Glide Fling a paper plane off the desk and fly it over a sunlit old town. Open your fist to throw. Tilt a flat hand to bank. Move your hand to look around. Pinch and hold to step in. · Click · Arrows and Enter Glide Glide FOLDING THE PAPER | followup3 |
| ECHO NOEIN: Residual Front | PASS | NOT_CONFIRMED | Launched briefing into combat; timer 00:12, level 1, damage 150 and movement input observed. | followup4 |
| ChronoCards | PASS | NOT_CONFIRMED | Fullscreen setup, deck dealt, hand card selected for placement; requires at least 1280 px. | interactive |
| Voxel Musou | UNCONFIRMED | NOT_CONFIRMED | Audio sample-rate mismatch (48 kHz buffer / 44.1 kHz context) stops loading, also reproduced in original website tab. | followup2 |
| Price the Deal | PASS | PASS | Submitted fictional $100 bid; advanced to bid 2/5 with higher-price feedback on desktop and touch. | interactive |
| A Game About Capybaras Delivering Food | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: A Game About Capybaras Delivering Food Open full game ↗ ✎ Open Editor (`) ⇗ Pop Out ▦ Wire ↺ Reset ⚙ Phys ⛭ Cam ☖ Store ↻ Regen 🚗 Garage + 5 Items ✕ Clear ✔ Mission OK ✘ Mission Fail 💾 Save to Source 📺 DISPLAY ▼ PS1 Warp Intensity 1 Dither Enabled on Dither Levels 7 Bayer Matrix  | followup3 |
| Mehter | PASS | NOT_CONFIRMED | Selected Duyek March and started rhythm round; input processed, round reached grade C/result screen. | followup4 |
| Battle Drones | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: Deploying to Riverlands… | followup2 |
| どっち撃つねん | PASS | NOT_CONFIRMED | Started wave 1 and dragged aim; rendered active targets and score 350. | followup4 |
| 雪迹 Cold Smoke | PASS | NOT_CONFIRMED | Started skiing and steered; HUD showed 29 km/h and 3 m descent. | followup3 |
| MAAD MAXXING | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: REAL-TIME · IN A BROWSER · NO MODELS · NO TEXTURES FLASHING LIGHTS · PRESS ESC FOR CALM MODE | followup3 |
| u/NIVERSE — Orbital Duel | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed:   SOUND OFF  ORBITAL MECH COMBAT  LOADING UNITS… ↗ VRM + VRMA SYNCHRONIZATION U/ NEURAL LINK / INITIALIZING UNIT SYNCHRONIZATION U-FANG-RED001 / DECODING MODEL BLACK / DECODING MODEL Preparing your unit for deployment | followup2 |
| Patchwork Quilt | BLOCKED | BLOCKED | Nested patchusercontent player restricts frame-ancestors to https://patch.gg. | baseline |
| Vreisa Temple Graveyard | UNCONFIRMED | NOT_CONFIRMED | Potato mode loads world; Enter the Graveyard asks for a public player name. No profile submitted. | followup3 |
| Siege Wing | UNCONFIRMED | NOT_CONFIRMED | Source displays FAILED TO START: Invalid typed array length: 19821 after asset loading. | followup2 |
| Goblin Survivors | UNCONFIRMED | NOT_CONFIRMED | Solo mode selected; starting requires a player name visible to other players. No external profile submitted. | production-interactive |
| Wildbrush | PASS | NOT_CONFIRMED | Started world, acquired control and moved; character, trial HUD and distances rendered. | followup4 |
| Kansō | PASS | NOT_CONFIRMED | Selected tree, entered garden and selected Water tool; original app logged a non-blocking syntax error. | interactive |
| Antiques Fraudshow | PASS | NOT_CONFIRMED | Started, drove to location, selected item; day 2 inspection screen with a free oil painting and Take/Leave controls. | production-final |
| Valsera | UNCONFIRMED | NOT_CONFIRMED | Original canvas/player rendered; controls or gameplay not conclusively verified after retries. | followup2 |
| TECHNICAL DEBT | PASS | PASS | Started story; opened Deborah message; unread counter changed from 2 to 1 on desktop and touch. | followup2 |
| fly.pieter.com | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: ✈️ fly.pieter.com  by @levelsio + Cursor + ThreeJS  A fun free-to-play MMO flight sim, 100% made with AI, without loading screens and GBs of updates every time you wanna play 😊   Join the game  Promote your startup with its own in-game ad and reach 100,000+ people  Live flight ra | baseline |
| 雾锁山门 | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: 魂玉0 0 B 空 左键 右键 F Q 空格 Shift E 3 这个游戏由 AI 用 guizang-game-skill 做成 · 看它是怎么做的 ↗ 歸藏作品 磨偃月刀 武器挂点32% 设置 | followup3 |
| Frostfall | BLOCKED | BLOCKED | Official play link redirects to /frostfall/index.html; frame-ancestors self blocks GAVIX. | baseline |
| Hit & Run in the Browser | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: Building Evergreen Terrace · 26/26 | followup3 |
| Legends of Future Past | BLOCKED | BLOCKED | Requires email/Google account; no guest gameplay available in inspected screen. | baseline |
| Ardennes Dusk | PASS | NOT_CONFIRMED | Started engine, moved Sherman and fired; active tank HUD and battlefield rendered. | followup3 |
| BLINDSIDE | UNCONFIRMED | NOT_CONFIRMED | Unity loader throws undefined subarray; could not leave loading in iframe. | followup2 |
| Dead Headway | PASS | NOT_CONFIRMED | Started raid and moved; objective, health, ammo and distance HUD active. | followup2 |
| Arkenfall | PASS | NOT_CONFIRMED | Entered world and advanced NPC dialogue with E; active mission to find Old Maren and player movement. | followup4 |
| Painted Valley | BLOCKED | BLOCKED | Nested patchusercontent player restricts frame-ancestors to https://patch.gg. | baseline |
| Friends & Fables | BLOCKED | BLOCKED | Redirects to play.fables.gg/login; source sends X-Frame-Options DENY. | baseline |
| PaperRoute | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: Loading your neighbourhood. | followup3 |
| GoKart Mania | UNCONFIRMED | NOT_CONFIRMED | Original canvas/player rendered; controls or gameplay not conclusively verified after retries. | followup3 |
| Project Genie | BLOCKED | BLOCKED | Research-product introduction/access page, not a standalone public game; Google AI Ultra access shown. | baseline |
| Sumiro | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: Sumiro  grinding ink | followup2 |
| Impossible Journey | PASS | NOT_CONFIRMED | Created a new local empty save slot; entered rollstead scene and used movement controls; survival HUD active. | followup3 |
| Pokémon Survivors | PASS | NOT_CONFIRMED | Chose second move, moved in Ruins Field; timer 00:18 and nine defeats observed. | production-final |
| 尸潮 · 撤离防线 | PASS | NOT_CONFIRMED | Started defense wave, fired a shot (ammo 29), reached death/retry state. | followup3 |
| Tidewater | PASS | NOT_CONFIRMED | Entered island world and dismissed guide; walking HUD, cooler and rod controls present. No full fishing loop verified. | followup4 |
| REMATCH | PASS | NOT_CONFIRMED | Selected last-20 challenge, started, held Space and aimed; active wall-ball round with timer and depth controls. | production-final |
| Long Wind | UNCONFIRMED | NOT_CONFIRMED | Inspected original frame and attempted start; not confirmed. Observed: 长风 天苍苍 · 野茫茫 地 · earth 剑 | followup3 |
| Suikin | PASS | PASS | Started instrument with keys and taps; start overlay closed and water/instrument scene responded. | followup3 |

## Vận hành / rollback

Migration đã tự chạy thành công trên DB local biệt lập: 60 audit, 136/136 mục vẫn công khai; 57 VERIFIED, 26 CANDIDATE, 41 BLOCKED, 12 ERROR cho toàn danh mục. Nhóm CANDIDATE còn gồm 2 game ngoài nhóm 60 của lượt này. Không áp vào production trong lượt này. Dữ liệu metadata đi cùng mã nguồn; không commit database hoặc binary game. Rollback code giữ metadata và audit; không xóa lịch sử Flyway.

Giới hạn cần tác giả xử lý: CSP/X-Frame-Options, tài khoản/quyền truy cập và lỗi tài nguyên bên trong game. GAVIX không thể làm iframe có mọi quyền như tab độc lập mà vẫn giữ chính sách của trình duyệt và tác giả.
