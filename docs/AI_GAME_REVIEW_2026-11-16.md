# Kiểm duyệt danh mục AI — 16/11/2026

**Cập nhật theo yêu cầu chủ dự án:** công khai toàn bộ **136 game** và bỏ bước kiểm duyệt trước khi đăng. Migration `V202611160003` thực hiện yêu cầu này; trạng thái iframe và bằng chứng chơi thử giữ nguyên. 84 URL có header đủ điều kiện mở khung (29 từng được chơi thử); 39 bị chặn và 13 lỗi kiểm tra có liên kết tới nguồn. Việc công khai không xác nhận tất cả game hoạt động.

Direct Python Playwright với Chrome, context signed-out riêng từng game, sandbox cùng player, không cookie GAVIX hay quyền thiết bị. 84 game đủ điều kiện header đã được mở desktop 1024×768/mobile 390×844; các lượt thử controls bổ sung dùng desktop 1440×900. Đã xem ảnh desktop/mobile thu được và nội dung/control thực tế; sáu báo cáo cơ sở không chụp được ảnh được ghi là timeout, không tính pass. Có 56 lượt thử bổ sung (25 + 22 + 8 + 1 game, hai viewport), gồm lượt riêng xác nhận lại Pelican mobile. Không dùng HTTP 200, load hoặc chỉ tên menu làm bằng chứng chơi được.

Duyệt nghĩa là đã thấy màn chơi hoặc phần mở đầu tương tác theo ghi chú dưới đây; không phải kiểm thử trọn gameplay, không bảo đảm lưu tiến độ, mọi control cảm ứng hoặc hiệu năng mọi thiết bị. Một số game ưu tiên bàn phím. Lỗi timeout của công cụ khi game đã đổi màn hình được ghi đúng thực tế; game chỉ ở loading/menu không được đánh dấu VERIFIED. Các báo cáo trước khi sửa cổng loopback bị trùng và lượt bị reboot không được dùng làm bằng chứng.

Hai job đã đọc hết danh mục nhưng kết thúc FAILED vì 13 lỗi kỹ thuật ở bước kiểm tra URL. Không bỏ robots, login, CAPTCHA hoặc header của tác giả. Metadata giữ tác giả đúng như nguồn cung cấp (AI8Games có thể là tên nhà phát hành trong JSON-LD); không gán thành user GAVIX. Quyền sử dụng dựa trên xác nhận của chủ dự án trong kế hoạch.

Snapshot Flyway `V202611160002` chứa cả 136 metadata và quyết định; lưu quyết định kiểm tra ban đầu; migration 003 công khai cả 136. Không chứa tài khoản, session, cookie, token hoặc nội dung game. Migration 002 giữ bản ghi đã có; 003 chỉ đổi DRAFT thành PUBLISHED cho URL trong snapshot, giữ nội dung sửa tay và HIDDEN.

Bằng chứng local (không commit ảnh/game): `.local/ai-games-review/browser-verified`, `interaction`, `interaction2`, `controls-final`, `pelican-recheck`; 168 báo cáo cơ sở + 112 báo cáo controls. Danh mục/decisions và báo cáo theo ID/URL giúp đối chiếu tại thời điểm kiểm tra. QA giao diện GAVIX riêng: `.local/ai-games-discovery-qa/report.json`.

| Game | Bằng chứng trước yêu cầu công khai toàn bộ | Ghi chú |
|---|---|---|
| [Awa ga Kienai](https://nkworks-games.com/awa-kienai/) | Đã thử chơi | Bắt đầu chuyển vào màn chơi, thanh mức bọt và trạng thái gội đầu; desktop/mobile. |
| [Bubble Fish Battle](https://ulpidiia-bubble.pages.dev/) | Đã thử chơi | Màn chiến đấu theo lượt hiện Pokémon-style HUD, nhân vật và hộp thoại trên hai viewport. |
| [Castle Valley](https://omw-game.kimaki.dev/) | Đã thử chơi | Cảnh FPS và HUD hiện trên hai viewport; mobile nhận tap canvas. Desktop có timeout đọc DOM, ảnh vẫn ghi nhận màn chơi. |
| [ER-6 Terrain Explorer](https://fable-rover.vercel.app/) | Đã thử chơi | Mô phỏng xe 3D chạy, bảng điều khiển và chỉ số xuất hiện; đã thử ArrowUp, mobile hiển thị. |
| [EYEWALL: Marazul Bay](https://anton-abyzov.github.io/fortnite-3js/) | Đã thử chơi | PLAY vào màn chơi trên máy bay, HUD và E nhảy; mobile có điều khiển. |
| [Hamsi](https://furkiozknn.github.io/hamsi) | Đã thử chơi | New season mở ngày 1, tiền và chợ cảng trong trò chơi; desktop/mobile. |
| [Hardwood Draft](https://hardwooddraft.netlify.app/) | Đã thử chơi | Start Draft mở lượt chọn đội hình PICK 1/5; desktop/mobile. |
| [Momiji Lake](https://dazzling-frangipane-d3bf3b.netlify.app/) | Đã thử chơi | Start bỏ màn mở đầu, hiện hồ và điều khiển chèo trên mobile. |
| [PaletteRider](https://aashishgtbit.github.io/PaletteRider) | Đã thử chơi | Ride into the painting chuyển sang cảnh đạp xe; desktop/mobile. |
| [Pelican on a Bike](https://lf3-static.bytednsdoc.com/obj/eden-cn/nulojnulwlo/pelican-bike/index.html) | Đã thử chơi | Nút vào im lặng mở mô phỏng xe, vận tốc và quãng đường; desktop/mobile. |
| [Peri Golf](https://furkiozknn.github.io/peri-golf) | Đã thử chơi | Play mở lỗ golf 1/12, tap/click canvas bỏ hướng dẫn; desktop/mobile. |
| [Pixel Plays](https://pixel-plays-ruby.vercel.app/) | Đã thử chơi | Sân chơi, điểm số và hướng dẫn kéo thả hiện trên hai viewport; tap/click canvas đã thực hiện. |
| [Pixel Shanghai: Lane Radio](https://ringhyacinth.github.io/hyacinth.im-site/pixel-shanghai/) | Đã thử chơi | Start a new day vào sân nhà, nhân vật và hội thoại; desktop/mobile. |
| [Sasarete Tamaruka!](https://nkworks-games.com/sasarete-tamaruka/) | Đã thử chơi | Bắt đầu được vòng chơi với đồng hồ chạy; desktop/mobile. |
| [Shigo vs Wakamono Kotoba](https://nkworks-games.com/shigo-vs-wakamono/) | Đã thử chơi | Chọn đấu CPU vào trận 1 và các đáp án; desktop/mobile. |
| [STORM RACE](https://storm-race.vercel.app/) | Đã thử chơi | Start mở đường đua, xe và countdown/HUD; mobile đồng hồ chạy. Desktop click timeout sau khi màn chơi đã mở. |
| [Tennis](https://tennis.sixfingerpunch.com/) | Đã thử chơi | Sân Pong, vợt và bảng điểm hiển thị; đã gửi ArrowUp; desktop/mobile. |
| [The Great Taxi Assignment](https://great-taxi-assignment.netlify.app/) | Đã thử chơi | Start playing mở xe taxi, bản đồ và nhiệm vụ đón khách; desktop/mobile. |
| [The Last Match](https://huochai.yichen.ai/) | Đã thử chơi | Bấm bắt đầu chuyển vào cảnh mở đầu 3D; desktop/mobile. |
| [Three.js Quake](https://mrdoob.github.io/three-quake/) | Đã thử chơi | Màn FPS và HUD hoạt động; đã thử ArrowUp. Mobile hiển thị nhưng ưu tiên bàn phím. |
| [Tick Tock Bonk](https://tick-tock-bonk.blanchardk.workers.dev/) | Đã thử chơi | Play và Got it mở bàn puzzle với ô kéo thả và nút GO; desktop/mobile. |
| [Tidebloom Rally](https://bench-portal.pages.dev/games/kart-astra-solo/) | Đã thử chơi | Start vào đường đua, xe và LAP 1/3; desktop/mobile. |
| [What the Water Keeps](https://what-the-water-keeps.vercel.app/) | Đã thử chơi | Push off vào cảnh chèo thuyền; desktop/mobile. |
| [WONTFIX](https://wontfix-game.netlify.app/) | Đã thử chơi | Enter the station mở màn FPS airlock, mục tiêu và HUD; desktop/mobile. |
| [ZUZU · 庭院日和](https://zuzu.usdts.de/?character=dawn) | Đã thử chơi | Sân 3D hoạt động và chọn bóng rổ; desktop/mobile. |
| [Çay Ocağı](https://furkiozknn.github.io/cay-ocagi) | Đã thử chơi | Start game mở ngày 1, đồng hồ và các trạm pha trà; desktop/mobile trong lượt cơ sở. |
| [万法仙途 · Myriad Dao](https://wanfa-xiantu.pages.dev/) | Đã thử chơi | Begin Cultivating chuyển sang mở đầu; đã kiểm Start/Next, Stop, retry và fullscreen trong GAVIX. |
| [运输船 · Transport Ship 3D](https://claude-opus-5-5-cf-transport-ship.pages.dev/) | Đã thử chơi | Bắt đầu vào trận FPS, đồng hồ chạy, súng và HUD; desktop/mobile. Desktop click timeout nhưng ảnh xác nhận màn chơi. |
| [飞车 3D](https://claude-opus-5-5-qqfeiche3d.pages.dev/) | Đã thử chơi | Bắt đầu đua vào track, đồng hồ và các xe; mobile có nút điều khiển. |
| [1 in 8 Billion](https://1in8b.life/en/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [3AM Stories](https://3am.x10.games/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE |
| [A Game About Capybaras Delivering Food](https://capybara-vibejam26.leocoout.dev/) | Chưa xác nhận chơi được | Bắt đầu chưa hoàn tất, game khuyến nghị máy tính. |
| [Aestra: The Last Wish](https://tesana.com/game/aestra-the-last-wish) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Agentic Wars: Conquest](https://agenticwarsconquest.com/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Almost Surgery](https://almostsurgery.ragim.dev/) | Chưa xác nhận chơi được | Dừng ở màn tải, chưa xác nhận gameplay. |
| [Anomaly](https://claude.ai/artifact/KzcgJiWGf4FTancdwHJ5Da) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Antiques Fraudshow](https://antiquesfraudshow.vercel.app/) | Chưa xác nhận chơi được | Vẫn ở tiêu đề sau Enter; chưa xác nhận vòng chơi. |
| [Ardennes Dusk](https://ardennes-dusk.vercel.app/) | Chưa xác nhận chơi được | Desktop timeout/ảnh trống; mobile chỉ mở màn giới thiệu. |
| [Arkenfall](https://www.arkenfall.site/) | Chưa xác nhận chơi được | Dừng ở tải thế giới, chưa xác nhận gameplay. |
| [Backrooms: Dimension 9](https://dimension9.space/) | Chưa xác nhận chơi được | Màn giới thiệu còn warming up; chưa xác nhận vào thế giới. |
| [Ballpoint Gambit](https://ballpoint-gambit.vercel.app/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_RATE_LIMITED |
| [Battle Drones](https://simonw.github.io/battledrones/) | Chưa xác nhận chơi được | Start mở chọn bộ khởi đầu; chưa xác nhận trận sau lựa chọn. |
| [Bay 07 Sentry Breach](https://claude.ai/artifact/EZ6VRnifgZKtDWHcvgXHQ1) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [BLINDSIDE](https://blasin.itch.io/blindside) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Checkers](https://claude.ai/artifact/FWsMRoBS6tpaZLQPjnN4Ah) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [ChronoCards](https://chronos.chrono-cards.workers.dev/) | Chưa xác nhận chơi được | Desktop mở giới thiệu; mobile không hỗ trợ, chưa xác nhận ván chơi. |
| [Claude of Duty](https://www.playdrop.ai/@mattshumer_/claude_of_duty) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Cruising Bones](https://cruisingbones.com/) | Chưa xác nhận chơi được | Chỉ xác nhận trang giới thiệu, chưa vào bản chơi. |
| [Dead Headway](https://dead-headway.vercel.app/) | Chưa xác nhận chơi được | Dừng ở thông báo trạm/điều khiển, chưa xác nhận màn chơi. |
| [Desk Racer](https://aistudio.google.com/apps/bundled/desk-racer) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_ROBOTS_DENIED |
| [DUST FRONT](https://dust-front.mustafaakin.dev/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [ECHO NOEIN: Residual Front](https://noanoa.itch.io/echo-noein-battlefront) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Emberfall](https://emberfall-arena.netlify.app/) | Chưa xác nhận chơi được | Màn chọn năng lực/bắt đầu, chưa xác nhận vào thành phố. |
| [Evensong](https://evensong-phi.vercel.app/) | Chưa xác nhận chơi được | Desktop còn tải; mobile yêu cầu xoay màn hình. |
| [Fanto's Mega-Mart](https://wavedash.com/games/fantos-mega-mart) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE |
| [fly.pieter.com](https://fly.pieter.com/) | Chưa xác nhận chơi được | Yêu cầu CAPTCHA/tên người chơi; không vượt kiểm soát truy cập. |
| [Friends & Fables](https://fables.gg/) | Chưa xác nhận chơi được | Play Now dẫn tới nội dung bị chặn trong iframe. |
| [Frontline Zero](https://www.frontlinezero.com/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Frostfall](https://pokeable.app/games/frostfall) | Chưa xác nhận chơi được | URL dẫn trang giới thiệu Pokeable; chưa xác minh URL chơi trực tiếp. |
| [Goblin Hunter 2](https://goblin-hunter-game-2.netlify.app/) | Chưa xác nhận chơi được | Desktop tới đoạn giới thiệu sau chọn độ khó, mobile còn loading. |
| [Goblin Survivors](https://goblinsurvivors.com/) | Chưa xác nhận chơi được | Canvas menu đã mở; chưa xác nhận bắt đầu trận. |
| [GoKart Mania](https://gokart-mania.vercel.app/) | Chưa xác nhận chơi được | Desktop timeout; mobile thông báo cần bàn phím. |
| [Happy Farm](https://cozy-farm-2d.rork.app/) | Chưa xác nhận chơi được | Play mở thiết lập ngôn ngữ, chưa hoàn tất vào gameplay. |
| [Hit & Run in the Browser](https://vheissu.github.io/hit-and-run-web/) | Chưa xác nhận chơi được | Chưa hoàn tất xây dựng/tải thế giới trong lượt kiểm tra. |
| [Hogwarts Royale](https://www.spawn.co/@mattshumer/hogwarts-royale) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [I Would Have Gotten Away With It](https://i-would-have-gotten-away-with-it.netlify.app/) | Chưa xác nhận chơi được | Dừng ở loading Unlocking the manor trong lượt kiểm tra. |
| [Impossible Journey](https://befuddlebug.itch.io/impossible-journey-machine) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [INKWAVE](https://inkwave-aah.pages.dev/) | Chưa xác nhận chơi được | Chưa tải xong màn chơi trong lượt kiểm tra. |
| [IP, PLEASE](https://ip-please.github.io/) | Chưa xác nhận chơi được | Dừng ở chọn ngôn ngữ; chưa xác nhận vòng chơi. |
| [Jade Road](https://dainer-ai.biz/jade) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Kansō](https://kansogame.com/) | Chưa xác nhận chơi được | Play mở hướng dẫn/chọn cây; chưa xác nhận bắt đầu chăm cây. |
| [Komiya in the Interrogation Room](https://claude.ai/artifact/HgsUQQywVPG8X87dp1NWHu) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [League of Spawn](https://www.spawn.co/@izkimar/league-of-spawn/play) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Legends of Future Past](https://lofp.metavert.io/) | Chưa xác nhận chơi được | Bắt buộc đăng nhập/tạo tài khoản. |
| [Long Wind](https://jbang2004.github.io/long-wind/) | Chưa xác nhận chơi được | Dừng ở loading trong lượt kiểm tra. |
| [Luke and the Lost Relic of Atlas](https://game.pixila.net/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Lykewake](https://claude.ai/artifact/GEG9DXCDBSjTGYBg9884rY) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [MAAD MAXXING](https://maad-maxxing.vercel.app/) | Chưa xác nhận chơi được | Desktop còn tải; mobile không hỗ trợ. |
| [Mehter](https://furkiozknn.github.io/mehter) | Chưa xác nhận chơi được | Có một lượt mobile vào màn rhythm; desktop chưa xác nhận ổn định. |
| [Murim's Last Hope: David](https://echoplayroom.itch.io/murims-last-hope) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [NightClub: Drift & Speed](https://nightclub-driftspeed.xyz/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE |
| [Oil Paint](https://patch.gg/blendi/oil-paint) | Chưa xác nhận chơi được | Trang Patch có iframe con bị chặn/không tải được. |
| [On My Way Babe](https://yoldayimaskim.space.fast/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE |
| [OpenMMO](https://openmmo.to.nexus/) | Chưa xác nhận chơi được | Nguồn yêu cầu đăng nhập Google; không dùng tài khoản để kiểm thử. |
| [Oxy's Life](https://claude.ai/artifact/71RLfDH5Pk2m8yneFAcLH6) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Painted Valley](https://patch.gg/blendi/painted-valley) | Chưa xác nhận chơi được | Trang Patch có iframe con bị chặn/không tải được. |
| [Palm Coast](https://claude.ai/artifact/5Kx2WdUyMAbAFLLKiyUh18) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [PaperRoute](https://www.paperroute.lol/) | Chưa xác nhận chơi được | Chỉ xác nhận trang mở đầu, chưa vào màn giao báo. |
| [Patchwork Quilt](https://patch.gg/blendi/patchwork-quilt) | Chưa xác nhận chơi được | Trang Patch có iframe con bị chặn/không tải được. |
| [Peekle](https://peekle.io/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE |
| [Pelican on a Bike](https://claude-opus-5-5.riba2534.cn/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_TOO_LARGE |
| [Pendekar](https://pendekar.io/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Pokémon Survivors](https://www.pokemonsurvivors.com/en/) | Chưa xác nhận chơi được | Vẫn ở Press any key sau thao tác Enter. |
| [Price the Deal](https://structuralvacancy.com/play) | Chưa xác nhận chơi được | Chỉ xác nhận trang câu đố bất động sản; chưa thử vòng trả lời. |
| [Project Genie](https://labs.google/projectgenie) | Chưa xác nhận chơi được | Trang sản phẩm Project Genie, chưa phải game chơi trực tiếp. |
| [Reef Dive](https://wavedash.com/games/reef-dive) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE |
| [REMATCH](https://rematch.roxstar.app/) | Chưa xác nhận chơi được | Dừng ở màn giới thiệu/chọn race; chưa xác nhận gameplay. |
| [Riposte: Frontline](https://www.playriposte.com/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Road Rage: Badlands](https://claude.ai/artifact/43ZtcmsKqTf5hmoKnmQkWs) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Roadster Rush](https://roadster-rush.ai.studio/) | Chưa xác nhận chơi được | Vẫn ở màn bắt đầu sau phím Space; chưa xác nhận vòng chơi. |
| [Roadster: Launch Night](https://claude.ai/artifact/U2aPJpwKLNWVgAttFf1vzJ) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Run to Mars](https://rocketstomars.io/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Saltline](https://claude.ai/artifact/BGY1SztrAYcJQHSsnHHGmp) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [SCRAPFALL](https://meticulai.com/games/scrapfall/) | Chưa xác nhận chơi được | Không lấy được màn chơi; ảnh trống/timeout. |
| [Show of Hands](https://meticulai.com/games/show-of-hands/) | Chưa xác nhận chơi được | Desktop mở chọn minigame, mobile thông báo chỉ dành máy tính; chưa thử minigame cụ thể. |
| [Siege Wing](https://bannerfall.itch.io/siege-wing) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Skyhold](https://skyhold.lol/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Skywake](https://app.usecrayon.ai/play/992c2130-43da-416b-a577-aed9514d3057) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Smash Shack](https://wikiwayne.com/games/smash-shack) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE |
| [splatpunk](https://splatpunk.com/) | Chưa xác nhận chơi được | Chỉ xác nhận trang chọn website; chưa xác nhận vòng chơi. |
| [Starry Nightrider](https://starrynightrider.com/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Suikin](https://suikin.tokyoaivisuals.club/) | Chưa xác nhận chơi được | Dừng ở loading trong lượt kiểm tra. |
| [Sumiro](https://xikhar.github.io/sumiro/) | Chưa xác nhận chơi được | Ảnh gần trống/loading, chưa xác nhận gameplay. |
| [TECHNICAL DEBT](https://cult-of-communication.itch.io/technical-debt) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Teleoperator](https://teleoperator.mindblown.ai/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [The Little Prince: Among the Stars](https://littleprince.dev/) | Chưa xác nhận chơi được | Dừng ở màn mở đầu; chưa xác nhận vào gameplay. |
| [Thoon Run](https://idnn.tv/play/thoon-run) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_GAME_HTTP_202 |
| [Tidewater](https://dgreenheck.github.io/tidewater/) | Chưa xác nhận chơi được | Dừng ở tải reef/controls, chưa xác nhận gameplay. |
| [Touchdown](https://moondao.com/touchdown) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_SOURCE_UNREACHABLE |
| [Turbo Tails](https://turbo-tails.vercel.app/) | Chưa xác nhận chơi được | Desktop ở chọn single player, mobile còn loading; chưa xác nhận vòng đua. |
| [u/NIVERSE — Orbital Duel](https://universe-duel.vercel.app/) | Chưa xác nhận chơi được | Dừng ở unit synchronization, nút bắt đầu disabled. |
| [Unmake](https://app.thinklet.io/t/unmake-1d8603) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Valsera](https://valsera-game.vercel.app/) | Chưa xác nhận chơi được | Dừng ở Press any key; mobile yêu cầu xoay ngang. |
| [Voltane](https://playvoltane.com/en) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Voxel Musou](https://voxel-musou.vercel.app/) | Chưa xác nhận chơi được | Vẫn ở menu sau Enter; chưa xác nhận trận chơi. |
| [Vreisa Temple Graveyard](https://tcpoole.com/graveyard/) | Chưa xác nhận chơi được | Chỉ mở chọn cấu hình; chưa vào màn chơi. |
| [WenWare](https://wen-ware.com/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Wildbrush](https://wildbrush.vercel.app/) | Chưa xác nhận chơi được | Tải chưa ổn định, có timeout/ảnh trắng; chưa duyệt. |
| [Wolfcha](https://wolf-cha.com/) | Chưa xác nhận chơi được | Kiểm tra nguồn chưa đạt: AI_ROBOTS_UNAVAILABLE |
| [Zork · The Great Underground Empire](https://zork-underground-empire.netlify.app/) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [Órbita](https://claude.ai/artifact/26jZmcnM8ukBoXyMta1kNu) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [どっち撃つねん](https://ttk1.github.io/docchi-utsunen) | Chưa xác nhận chơi được | Màn giới thiệu/demo có nút play; chưa xác nhận chơi thực tế. |
| [クレアの無限人狼バトルロワイヤル](https://claude.ai/artifact/KnDN8tj8PWNe3YRAh1citH) | Chưa xác nhận chơi được | Header nguồn chặn iframe: AI_GAME_FRAME_DENIED |
| [尸潮 · 撤离防线](https://deadwater-port-survival.ma1902056219.chatgpt.site/) | Chưa xác nhận chơi được | Desktop timeout; mobile còn tải. |
| [雪迹 Cold Smoke](https://huisky.xyz/cold-smoke/play/) | Chưa xác nhận chơi được | Dừng ở loading setting the light; mobile xoay màn hình. |
| [雾锁山门](https://op7418.github.io/guizang-game-skill/) | Chưa xác nhận chơi được | Dừng ở màn mở đầu, đọc DOM timeout. |
