# GAVIX Launcher cho Windows

Bản thử Windows x64 0.8.0 có Khám phá, Thư viện, Tải xuống và tài khoản GAVIX. Danh mục Y8 có 72 game thuộc 8 thể loại. Trong Khám phá, nhập tên hoặc thể loại bằng tiếng Việt có dấu hoặc không dấu, lọc Online/Offline và sắp tên theo A–Z hoặc Z–A. Danh sách hiện 12 game mỗi lượt. Chạy `python scripts/import-y8-demo.py` từ thư mục gốc để làm mới metadata và ảnh bìa từ danh mục nhà phát hành. Game AI lấy từ API GAVIX và mở qua trang chơi công khai. Gói HTML5 do creator phát hành có thể cài offline sau khi moderator xác nhận đã thử offline và worker kiểm tra bản sao trong kho phân phối. Circuit 15 đi kèm để thử ngay cả khi máy chủ chưa bật tính năng.

Trang Khám phá dùng bìa thật trong phần tiêu điểm, kệ Chơi ngay và các nhóm theo thể loại. Chọn ảnh nhỏ hoặc nút trước/sau để đổi tiêu điểm. Mục Xem tất cả đưa đến danh mục, còn tên từng nhóm mở bộ lọc tương ứng. Web và launcher dùng chung ảnh WebP tại `apps/web/public/y8`. Vite đóng gói các ảnh này cùng ứng dụng Windows.

## Build

Tại thư mục gốc, cài Node và pnpm theo cấu hình monorepo, Rust stable MSVC, Visual Studio C++ Build Tools, Windows SDK và WebView2. Chạy `pnpm install --frozen-lockfile`, sau đó `pnpm --filter @gavix/desktop windows`. Lệnh này biên dịch frontend tĩnh rồi đóng gói NSIS per-user vào `apps/desktop/src-tauri/target/release/bundle/nsis`. Build thử nội bộ chưa ký Authenticode.

## Chạy thử

Mở **Circuit 15**, chọn **Cài game mẫu** và bật **Tạo icon Desktop**. Sau khi đóng tất cả cửa sổ GAVIX, mở shortcut để chơi. Chạm ô cạnh khoảng trống để trượt. Game tự chứa chỉ dùng loopback. GAVIX đối chiếu SHA-256 từng tài nguyên với bản mẫu biên dịch sẵn. Game Y8 dùng mã nhúng và ảnh từ danh mục nhà phát hành đã có trên website, tải khi người chơi bấm Chơi online.

Mỗi loại player có profile WebView2 riêng. Cửa sổ chính là nơi duy nhất được gọi command cài game và tạo shortcut. Shortcut chứa ID mục thư viện, và được lưu qua Windows Shell Link tại thư mục Desktop thực của người dùng. Phiên launcher đăng nhập bằng mã một lần qua trình duyệt và được bảo vệ bằng Windows DPAPI. Bản thử trong Downloads bật tính năng Cargo `desktop-studio`, mở Studio web trong một cửa sổ riêng. Bản build mặc định mở Studio trong trình duyệt.

## Cấu hình phân phối

API đọc `GAVIX_DISTRIBUTION_ENDPOINT`, `GAVIX_DISTRIBUTION_BUCKET`, `GAVIX_DISTRIBUTION_REGION`, `GAVIX_DISTRIBUTION_ACCESS_KEY` và `GAVIX_DISTRIBUTION_SECRET_KEY`. Bucket riêng tư, có quyền ghi, đọc, liệt kê multipart khi cần và xóa object. Drive, quét ZIP và kiểm duyệt dùng cấu hình Studio hiện có. Moderator chọn đúng bản web đã phát hành rồi xác nhận trong mục phân phối launcher. Bản bị thu hồi ngừng cấp ticket ngay. Worker xóa object ở lượt xử lý kế tiếp. URL cũ có thời hạn 180 giây. Game đã cài vẫn chơi được khi offline.

Hàng đợi lưu trong SQLite. Launcher tải từ kho qua HTTPS, nối theo ETag và Range, kiểm tra kích thước, SHA-256, cấu trúc ZIP và quyền tải trước khi đổi bản đang cài. Mở game dùng WebView2 riêng theo game. Khi gỡ, launcher giữ thư mục save và kiểm tra quyền sở hữu shortcut.

## Bộ cập nhật có chữ ký

`scripts/build-signed-launcher.ps1` tạo bộ cài NSIS và chữ ký updater từ public key, URL HTTPS của manifest và biến môi trường ký Tauri. Khóa riêng của kênh phát hành thuộc môi trường build. Dùng bộ cài preview khi thử nội bộ. Nút cập nhật chỉ xuất hiện trong bản có kênh ký. Muốn nâng cấp, người dùng kiểm tra phiên bản rồi xác nhận cài. Chuẩn bị manifest của kênh beta theo [Tauri Updater](https://v2.tauri.app/plugin/updater/). Chữ ký bản cập nhật và chữ ký Authenticode của Windows là hai bước riêng.

## Diễn tập Windows cục bộ

Cần PostgreSQL Testcontainers, S3 tương thích riêng tư, Java 21, Node/pnpm, Rust và WebView2. Dùng một thư mục QA mới cho mỗi lượt. Đặt `GAVIX_DESKTOP_QA_DIR` và mật khẩu ngẫu nhiên của tài khoản thử vào `GAVIX_DESKTOP_QA_PASSWORD`. Backend test tạo ZIP từ Circuit 15, đọc Drive qua fixture và giữ object S3 thật. Với `GAVIX_DESKTOP_QA_INTERACTIVE=true`, chạy `DesktopDistributionIntegrationTests` từ apps/backend, sau đó đọc cổng API từ ready.json.

Chạy web dev tại 127.0.0.1:39871 với `GAVIX_API_INTERNAL_URL` trỏ về cổng API của fixture. Trong apps/desktop/src-tauri, đặt `GAVIX_DESKTOP_LOCAL_ORIGIN=http://127.0.0.1:39871` rồi chạy `cargo test --features desktop-studio real_windows_install_play_and_uninstall -- --ignored --nocapture`. Đồng thời chạy `scripts/test-desktop-player.ps1 -FixtureDir <thư mục QA>` để thực hiện một lượt chơi trong cửa sổ game bằng Windows UI Automation. Bài test dùng profile desktop riêng, đăng nhập bằng tài khoản thử qua HTTP, kiểm mã trả về qua loopback, rồi cài, đăng xuất, chơi và gỡ. Ghi tệp `finish` vào thư mục QA sau cùng để backend kiểm tra thu hồi và đóng fixture.

Để thử riêng cập nhật khi đang chơi, đặt `GAVIX_DESKTOP_QA_DIR` trỏ tới một thư mục thử mới và `GAVIX_DESKTOP_LOCAL_ORIGIN` trỏ tới một cổng loopback còn trống. Trong apps/desktop/src-tauri chạy `cargo test defers_update_and_preserves_playable_release_on_checksum_failure -- --ignored --nocapture` cùng với script UI Automation ở trên. Bài này tự phục vụ hai bản Circuit 15 qua HTTP cục bộ, đưa một bản sai checksum vào hàng đợi và thử lại bằng bản đúng sau một lượt chơi trên bản cũ.

## Game AI tải về máy

Mở mục **Offline** trong GAVIX Launcher hoặc vào `/vi/offline-games` trên bản web có cùng danh mục. Có thể cài riêng một game hoặc dùng **Cài các game đang hiển thị** để tải các kết quả khớp bộ lọc. Hàng đợi xử lý lần lượt. Gói đã cài và tác vụ đang chạy được bỏ qua. Hồ sơ của từng game nằm ở `%LOCALAPPDATA%/vn.khanhlab.gavix.launcher/packages/profiles/<gameId>`. Game tự quyết định khi nào ghi tiến độ.

Danh mục giao diện nằm trong `apps/web/src/data/offline-ai.json`. Bảng tệp cho từng bản phát hành nằm trong `apps/desktop/src-tauri/resources/offline-sources.json`. Launcher lấy tệp từ URL đã chốt, kiểm tra kích thước và SHA-256 trước khi đóng gói và chỉ phục vụ game từ ZIP nội bộ khi chơi. Các tham chiếu tới tài nguyên đã tải được đổi thành đường dẫn nội bộ sau khi kiểm tra hash. Giữ nguyên gameId khi cập nhật để người chơi dùng tiếp hồ sơ cũ.

Trên máy chuẩn bị thư viện, chạy `python scripts/prefetch-offline-games.py` (Python 3.11+) để tải trước toàn bộ tệp, hoặc truyền danh sách slug. Chọn cài trong launcher để đưa chúng vào Thư viện. Bản cài trên máy khác tự tải trực tiếp từ nguồn tác giả. Trước khi build web, chạy `scripts/stage-desktop-installer.ps1` để đặt bộ cài Windows vào thư mục public. Bản thử chưa ký Authenticode.
