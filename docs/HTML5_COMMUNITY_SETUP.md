# HTML5, thư viện và cộng đồng — môi trường cách ly

Ngày 13/11/2026. Chủ dự án chọn làm và kiểm thử cách ly trước; domain và keys thật bổ sung sau. Tài liệu này mô tả code của nhánh `codex/html5-community`, không khẳng định production đã được triển khai.

## Chạy và kiểm chứng

Đọc [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), [PASSWORD_AUTH_SETUP.md](PASSWORD_AUTH_SETUP.md), [DRIVE_STORAGE.md](DRIVE_STORAGE.md) trước. PostgreSQL 18.6, Java 21, Next.js/Node theo phiên bản đã khóa trong repo. Không cần Redis.

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm contracts:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
./apps/backend/mvnw.cmd -B -ntp -f apps/backend/pom.xml clean verify
```

Backend integration tests cần Docker/Testcontainers hoặc database riêng có tên kết thúc `_test`. Không trỏ suite vào DB chung: suite có TRUNCATE. GitHub Actions chạy PostgreSQL thật và Nginx thật; `scripts/smoke-html5.mjs` chỉ cho chạy trong Actions trên stack rỗng, tạo fixture tạm rồi xóa. Fixture không nằm trong image ứng dụng.

```sh
docker compose -f infra/compose/dev.yaml -f infra/compose/stack.yaml \
  -f infra/compose/drive.yaml -f infra/compose/html5.yaml up --build -d
```

Platform: `http://127.0.0.1:8088`; game: `http://localhost:8091`. Hai hostname khác nhau; cookie local của 127.0.0.1 không được gửi đến localhost. Overlay này chỉ bind loopback, không phải manifest production. Để upload thật vẫn cần cấu hình Drive, ClamAV có definitions và tài khoản creator đã xác minh. Không có bypass đăng nhập, upload, scan hoặc duyệt trong runtime.

## Cấu hình

| Biến | Mặc định | Trách nhiệm |
|---|---|---|
| `GAVIX_HTML5_ENABLED` | false | D2/D3 chỉ bật sau khi gateway, volume, scanner sẵn sàng |
| `GAVIX_GAME_ORIGIN` | rỗng | HTTPS origin host riêng; backend và frontend phải giống nhau. HTTP chỉ cho localhost cách ly |
| `GAVIX_GAME_DIRECTORY` | `/srv/gavix-games` | Volume bền vững API ghi, gateway chỉ đọc; user API 10001 |
| `GAVIX_PUBLIC_ORIGIN` | theo môi trường | Origin chính xác cho CSRF và `frame-ancestors` gateway |

Gateway template chỉ thay hai origin từ cấu hình do operator quản lý; không nhận giá trị từ game/user. Không trỏ game origin về platform, không proxy asset qua Next.js/Spring. Production nên dùng một domain đăng ký riêng cho game và cookie `__Host-` trên platform. Không mount Docker socket hoặc secrets vào gateway; không bật cổng scanner ra Internet.

## Luồng phát hành

1. Creator đã xác minh tạo release HTML5, nhận resumable upload trực tiếp lên Drive riêng tư. ZIP tối đa 100 MiB như native builds.
2. Backend xác minh size/hash/visibility, worker quét ClamAV, fail closed nếu scanner lỗi. Luồng không có scan sạch giả khi thiếu dịch vụ.
3. Worker tải lại ZIP vào staging riêng, xác minh SHA-256 của chính bytes được giải nén. Apache Commons Compress `ZipFile` đọc central directory để nhận biết symlink/kiểu entry. Không chạy JS/HTML/server code trong backend.
4. Chặn path traversal, path tuyệt đối, backslash, tên ẩn/reserved, symlink/special file, encryption, duplicate/case collisions, extension ngoài allowlist, checksum/size sai. Giới hạn: 2.048 ZIP entries và tổng file/thư mục (kể cả thư mục ngầm); central directory tối đa 4 MiB được kiểm trước khi thư viện cấp phát objects; không ZIP64/multipart. Giới hạn dữ liệu: 32 MiB/file, 256 MiB tổng, ratio 100:1, 60 giây giải nén. Tên file ASCII an toàn; không ZIP lồng/PHP/executable. Không bắt buộc creator đặt tên `index.html`: ưu tiên file này ở gốc nếu có, nếu không tự chọn file `.html` duy nhất trong ZIP, kể cả trong thư mục con. Không có HTML trả `HTML5_ENTRY_NOT_FOUND`; nhiều HTML không có trang mặc định trả `HTML5_ENTRY_AMBIGUOUS`.
5. Creator có thể chọn `entryPoint` rõ ràng khi ZIP có nhiều HTML. Giữ nguyên file và đường dẫn của creator; khi chưa có index gốc, tạo launcher nội bộ `index.html` chuyển đến entry đã chọn trong cùng sandbox. Launcher tính vào giới hạn node/bytes, không ghi đè đường dẫn có sẵn (`HTML5_ENTRY_CONFLICT`). Sau đó di chuyển atomic thư mục immutable theo release UUID trên cùng volume; vẫn chưa public. DB `html_ready` chỉ cập nhật đúng worker lease. Sau scan đạt, creator/moderator được mở chơi thử bằng capability 15 phút qua `/preview/...`; gateway kiểm quyền riêng mỗi request. Moderator khác tác giả duyệt rồi mới publish. Nút duyệt metadata không thay thế kiểm tra nội dung game.
6. Mọi request asset qua Nginx `auth_request` kiểm tra DB: release hiện tại, PUBLISHED, HTML5 ready, tác giả ACTIVE. Smoke chủ động dừng API và yêu cầu asset để xác minh fail closed; không có fallback phục vụ file khi kiểm tra quyền lỗi. Trả lỗi khi API/DB không sẵn sàng. Không cache quyết định truy cập, response `no-store`.
7. Thu hồi/suspend chặn request mới ngay; worker xóa assets và Drive object. Frontend kiểm tra lại sau 30 giây/focus và dừng frame khi mất quyền. Bytes đã tải và mã đang chạy trên máy khách không thể bị thu hồi tức thì; nút Dừng tháo iframe.

## Chính sách player và tương thích

Iframe `sandbox="allow-scripts"`; gateway cũng gửi CSP `sandbox allow-scripts` khi URL được mở riêng. Không `allow-same-origin`, popup, top navigation, form, thiết bị hoặc clipboard. CORS `*` chỉ áp cho static game assets đã qua kiểm tra quyền, không credentials và không áp lên API platform. Mã game không có session/account token. GAVIX không xử lý postMessage do game gửi.

Hỗ trợ HTML/CSS/JS/module/WASM đơn luồng, assets tương đối trong ZIP và thư viện/CSS/font/ảnh/media từ HTTPS CDN (bao gồm Tailwind Play CDN, Three.js). CSP trên **game gateway** cho phép runtime compiler (`unsafe-eval`), inline script/style, blob worker, kết nối HTTPS và WSS. Không thay CSP của platform; không cần đóng gói lại game chỉ vì dùng CDN. Dùng `crossorigin="anonymous"` khi cần CORS cho module/WebGL assets; API/module/font ngoài phải chấp nhận CORS từ opaque origin (`null`), không dùng credentials của GAVIX.

Chưa hỗ trợ localStorage/IndexedDB, service worker, SharedArrayBuffer hoặc chạy PHP/Node/server code bên trong file HTML. Game dùng backend riêng cần backend đó hoạt động và cấu hình CORS phù hợp. ZIP vẫn có giới hạn dung lượng/extension, quét và kiểm duyệt; tài nguyên CDN có thể thay đổi và không nằm trong kết quả quét ZIP. Không giả vờ chuyển native build thành game web; native vẫn tải về qua Drive. Xem bằng chứng và thay đổi tương thích tại [Studio repairs](CHANGES_STUDIO_REPAIRS_2026-11-13.md).

Không có hạn mức CPU/RAM cứng cho một iframe từ ứng dụng web. Player chỉ khởi động khi bấm, có Dừng/toàn màn hình và tôn trọng reduced motion cho UI. Không dùng sự kiện iframe `load` làm bằng chứng game chạy thành công. Cần nghiệm thu từng engine/game mẫu trước khi công bố tương thích rộng hơn.

## Dữ liệu và kiểm duyệt

- Library là `(user_id,game_id)` idempotent, phân trang 20; lưu snapshot title/platform để game bị gỡ hiện là không khả dụng. Không lộ metadata draft mới. Save/remove chỉ tác động session hiện tại.
- Review: một review/user/game, 1–5 sao, tối đa 2.000 ký tự, không tự đánh giá game mình. Điểm trung bình chỉ lấy nội dung hiện và tác giả ACTIVE. Comment tối đa 2.000 ký tự. React render plain text, không HTML/Markdown tùy ý.
- Write review/comment/follow/report cần account ACTIVE + email verified. Actor/role lấy từ session + DB, không từ body. CSRF và Origin vẫn bắt buộc. Giới hạn 20 community mutations/phút/user bằng limiter hiện có (một API instance); phải thay shared limiter trước khi scale API replica.
- Follow không tự theo dõi, unique theo cặp. Có trang theo dõi trong thư viện.
- Chủ nội dung được xóa mềm; người khác được báo cáo (tối đa 500 ký tự). Moderator/admin xem queue và ẩn hoặc đóng báo cáo; ghi người/thời điểm xử lý. Review bị ẩn/xóa không được edit để đăng lại trong beta; cần quy trình kháng nghị riêng nếu mở cộng đồng rộng.
- Studio có thông báo bền vững cho trạng thái release, đã đọc/chưa đọc và thông báo trình duyệt tùy chọn khi trang còn mở. Community chưa có thông báo riêng, threading/reply, ảnh bình luận hoặc reputation. Không ghi email của tác giả vào public API.

## Vận hành và rollback

- Volume tối đa 10 GiB và 100.000 filesystem entries theo worker check; 512 MiB free space trước mỗi job; exclusive file lock giới hạn ingestion. Đặt filesystem/project quota 10 GiB trên host thật, theo dõi disk free/inode; application cap không thay quota OS trước trường hợp process khác cùng ghi volume.
- Gateway 128 MiB/1 CPU, read-only mount, 30 requests/giây/IP, burst 120, 16 connections/IP, 2 MiB/s/response, log rotation. Đây là giới hạn cấu hình, **không phải số concurrent users đã chứng minh**. ClamAV có ngân sách riêng đáng kể (overlay 4 GiB scanner + updater); kiểm tra RAM server trước bật.
- Backend không relay bytes đến người chơi. Mỗi asset vẫn cần một metadata check DB; đo tải thực trước mở public, thêm bounded edge authorization/CDN và R2 khi lưu lượng tăng. Không cache public assets dài hạn khi chưa có cơ chế revoke ở edge.
- CI tạo dữ liệu game/library/review/comment/follow/report trong DB server-ci rỗng, backup rồi restore vào container network-none riêng; so fingerprint toàn bộ trường của 7 bảng. Thêm drill archive/restore hai game assets fixture vào tmpfs không mạng và đối chiếu SHA-256; không sửa volume nguồn. Đây là kiểm chứng cơ chế cách ly, không thay snapshot/restore toàn bộ volume thật trên server đích.
- Sao lưu DB bằng [CD_HOME_SERVER.md](CD_HOME_SERVER.md), đồng thời snapshot `game-assets` và key mã hóa upload theo quy trình secret riêng. DB restore không tự khôi phục assets. Khi mất volume: tắt HTML5, giữ download nếu Drive còn hợp lệ, khôi phục snapshot vào volume độc lập rồi kiểm tra hash/index/gateway trước bật. Chưa có tự động rebuild từ Drive trong beta.
- Rollback: tắt HTML5 ở API/web và dừng public route gateway trước khi rollback image. Giữ migrations/schema/library/comments để không mất dữ liệu. Không drop bảng/repair checksum. Drive download vẫn dùng cấu hình riêng.
- Cần xác minh live sau: HTTPS/DNS/TLS host riêng, OAuth apps, Drive OAuth/quota/chunk upload, Turnstile keys, SMTP delivery, ClamAV definitions, backup assets/restore và load test trên phần cứng đích.

## Nguồn thiết kế

[MDN iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) giải thích opaque origin và giới hạn của load event; [Apache ZIP package](https://commons.apache.org/proper/commons-compress/zip.html) phân biệt central-directory attributes với streaming ZIP; [Nginx auth_request](https://nginx.org/en/docs/http/ngx_http_auth_request_module.html) quy định 2xx cho phép, 401/403 từ chối. Các giới hạn dung lượng và lựa chọn beta ở trên là quyết định của GAVIX, không phải đảm bảo từ nhà cung cấp.
