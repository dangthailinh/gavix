# Chuẩn bị Studio local trước nghiệm thu production

Ngày 13/11/2026. Trạng thái: **hoàn thành một phần; Drive OAuth đã kết nối, còn nghiệm thu tài khoản/luồng upload thật**. Không push, publish hoặc deploy.

## Vấn đề và thay đổi

Bản local trước chỉ chạy Next.js/Spring với DB, thiếu OAuth runtime, scanner và game gateway. Tạo stack Docker riêng gavix-studio-local, dùng lại database bản sao đã migrate, giữ các stack khác. API nạp các biến OAuth có sẵn từ .env; frontend dev được khởi động lại với GAVIX_GAME_ORIGIN. Không sửa code xác thực hoặc thêm mock/bypass.

### File trong lượt này

- infra/compose/studio-local.yaml: API, freshclam, clamd, init volume và gateway; tách network, không mở scanner ra host, secrets chỉ tới API, database phải chọn rõ.
- .env.drive.example: hai biến OAuth kho và callback; .env.drive local trống đã tạo và bị gitignore.
- scripts/check-studio-local.py: kiểm tra HTTP/flags/CSP và từ chối phục vụ release chưa có quyền; không dùng cookie cá nhân.
- scripts/tests/test_studio_local.py: kiểm tra yêu cầu database rõ, secrets chỉ ở API, loopback, scanner network internal và game volume chỉ đọc.
- docs/STUDIO_LOCAL_ACCEPTANCE.md: hướng dẫn tạo Drive client, consent, khởi động, role, test matrix và điều kiện production.
- docs/TASKS.md: trạng thái local và phần nghiệm thu còn thiếu.
- File change log này.

Runtime, env, báo cáo JSON và screenshots nằm trong .local/test-results đã ignore. Các thay đổi Studio API/UI trước đó được giữ nguyên. Không có migration mới trong lượt này.

## Kết quả thực tế

- Backend mvnw verify: **112 tests, 0 failures/errors/skipped**, BUILD SUCCESS; PostgreSQL Testcontainers riêng.
- Docker image gavix-api:studio-local build thành công; API healthy, Flyway validate 8 migrations, schema 202611130004 không cần migrate thêm.
- Cấu hình Compose: **3 tests pass**, không đọc secret thật trong test render.
- OAuth Google/GitHub enabled, POST tạo intent 200 rồi GET local authorization redirect 302 tới đúng provider, callback 127.0.0.1:3000, state và PKCE S256. **Chưa xác nhận live login/code exchange**.
- ClamAV 1.5.4, daily definitions 28182 ngày 13/11/2026; rubik_game.zip nhận stream: OK, exit 0. ZIP EICAR trong bộ nhớ nhận Eicar-Test-Signature FOUND, exit 1 đúng kỳ vọng. Đây là ClamAV thật, chưa qua Google Drive.
- Gateway Nginx healthy; unknown release bị 403, header CSP sandbox allow-scripts, không allow-same-origin.
- Tạm dừng API local: request unknown release nhận 500; sau khởi động API và health UP lại nhận 403. Không có asset được phục vụ khi API lỗi; chưa thử outage với release đã publish.
- Frontend CSP chứa game host localhost:8091, HTML5 flag true. Drive/scan flags ở API vẫn false vì chưa có kho; doctor exit 1 đúng trạng thái. Daemon scanner healthy độc lập với flag API.
- Direct Python Playwright: login và Studio trên desktop 1440×900/mobile 390×844, 4 ca pass, Google/GitHub buttons enabled, không page errors/overflow ngang; screenshot được xác minh. Không tự đăng nhập.
- AGY bị automatic tool review chặn trước khi thực thi (blocked by policy); không retry qua wrapper.

Bằng chứng: test-results/studio-local-setup/{scanner-results.json,oauth-initiation.json,readiness.json,browser-results.json,gateway-outage.json} và 4 PNG; surefire XML trong apps/backend/target/surefire-reports.

## Phần còn lại

Chủ dự án cho biết chưa có OAuth client Drive. Đã chuẩn bị hướng dẫn và file .env.drive trống, cần chủ tài khoản tạo client/cấp consent. Cần xác nhận tài khoản CREATOR và MODERATOR khác nhau, rồi mới upload/resume/quét/review/play/withdraw với Drive thật. Bước tạo public link vẫn cần chỉ thị rõ. Không đánh dấu nghiệm thu production PASS.

Production manifest hiện chưa tích hợp Drive/scanner/gateway; xử lý riêng sau khi local được nghiệm thu. Node chạy dev trên máy là 24.22.1, chưa phải pin 24.18.0 của repo. Không chỉnh pin hoặc deploy để che khác biệt.

## Retest OAuth cùng ngày

Chủ dự án chọn tái sử dụng OAuth Web client của Google login cho Drive. Đã kiểm tra hai bộ biến có cùng giá trị mà không in secret; cập nhật hướng dẫn, .env.drive.example và comment setup-drive.mjs để phản ánh lựa chọn này. Runtime không cần thay đổi; token Drive vẫn cần scope và consent riêng.

Đã chạy setup-drive.mjs để chờ consent thật. Google báo 403 access_denied ở bước Drive vì tài khoản chưa được phép trong Testing; login local báo 400 redirect_uri_mismatch. Đã xác định callback riêng 8765 cho kho và 3000 cho login, hướng dẫn thêm đúng Test users và giữ cả hai URI trong client. Chưa có refresh token/folder và chưa upload game trong lần thử này; cần hoàn tất cấu hình Google Console rồi retest.

## Sau khi thêm Test users và cấp quyền

- Chủ tài khoản cấp consent thành công; script exit 0, tạo folder private và ghi cấu hình vào file ignored trong .local. Không ghi credentials vào báo cáo.
- Google API thật: refresh token hoạt động; folder là thư mục, không nằm trong thùng rác, ownedByMe=true và chỉ có một permission user/owner.
- File cấu hình Drive được giới hạn ACL Windows cho operator, SYSTEM và Administrators; không còn kế thừa quyền đọc cho Users/Authenticated Users. Đường dẫn env đang dùng được ghi trong runtime.json ignored để không mất cấu hình khi recreate API.
- ClamAV healthy, definitions 28182. Bật Drive/scan trong env local và recreate API với đầy đủ env files; doctor đạt 9/9 kiểm tra, configured=true, liveAcceptanceComplete=false.
- Client Google ban đầu có callback 8088, production và Drive 8765, còn thiếu callback frontend 3000. Sau bước sửa Console, người dùng nhận ACCESS_DENIED ở /vi/account.
- Đã tái hiện qua HTTP: callback lỗi có Location trỏ về backend 8098. OAuthFlow dùng sendRedirect khiến servlet container mở rộng đường dẫn trang thành origin nội bộ. Sửa success/failure handler để ghi HTTP 302 và Location tương đối đã được allowlist; không mở quyền backend /vi/account, không tin forwarded host.
- Thêm ba ca HTTP thật với servlet container trong OAuthRoundTripTests: success giữ Location tương đối, external return/forwarded host không đổi đích, consent bị từ chối trở về trang login và không tạo phiên đã xác thực. Provider fixture vẫn chỉ nằm trong test source, không đại diện live Google login.
- Sau sửa: mvnw verify đạt **115 tests, 0 failures/errors/skipped**, BUILD SUCCESS; riêng OAuthRoundTripTests 13 ca. Image local đã rebuild và API healthy.
- Retest HTTP qua Next.js thật: callback từ chối trả Location=/vi/login?error=oauth_failed (không còn host/port backend); mở đích nhận HTML 200, session vẫn anonymous. Doctor tiếp tục 9/9 đạt. Bằng chứng bổ sung: test-results/studio-local-setup/oauth-redirect-after-fix.json và readiness-drive-connected.json.
- Đã cấp CREATOR cho đúng UUID local do chủ dự án xác nhận, giữ USER và tăng auth_version trong cùng transaction. Tài khoản ACTIVE, email verified; không cấp ADMIN/MODERATOR hoặc thay quyền production.
- Google từ chối đăng nhập trong Chrome do Direct Python Playwright mở với thông báo browser/app may not be secure. Đã đóng riêng cửa sổ kiểm thử; không thay flags để né kiểm tra của Google, không lấy cookie từ profile cá nhân. Chuyển bước login/upload sang trình duyệt thường do chủ tài khoản thao tác; agent kiểm tra kết quả backend/Drive/scanner. Chưa ghi nhận upload live thành công tại thời điểm này.

## Sửa CORS của phiên upload Drive

Creator đã tạo được release qua UI thật. Drive nhận đủ ZIP và checksum khớp, file owner-only, nhưng UI báo lỗi và release còn UPLOADING: phản hồi PUT cuối từ Google thiếu Access-Control-Allow-Origin. Không phải lỗi scanner hoặc thiếu quyền creator.

Direct Python Playwright đã tái hiện với phiên upload chẩn đoán riêng: probe 308 đọc được, PUT cuối báo Failed to fetch/CORS mặc dù Drive đã lưu đủ file. Bổ sung Origin=http://127.0.0.1:3000 vào request backend khởi tạo phiên thì PUT cuối trả 200 đọc được, không console/network errors. Ca upload chia phần 256 KiB đọc được Range=bytes=0-262143, probe rồi tiếp tục từ offset đó tới 200; size/SHA-256 khớp, owner-only. Chỉ xóa các artifact chẩn đoán vừa tạo (204), không xóa release người dùng.

- GoogleDriveStorage nhận origin đã được AuthProperties xác minh, thêm Origin khi tạo resumable session; không lấy origin tùy ý từ body hoặc forwarded header.
- GameConfiguration truyền origin cấu hình vào storage; không có biến môi trường hay migration mới.
- DriveProtocolTests xác minh header Origin bên cạnh bearer server-side, metadata private và publish chỉ khi yêu cầu rõ.
- Bằng chứng: test-results/studio-local-setup/drive-browser-transfer.json (tái hiện), drive-browser-transfer-origin.json (một phần), drive-browser-transfer-resume.json (resume thật). Đây là kiểm chứng transport Drive thật; chưa thay thế toàn bộ luồng GAVIX upload → scan → review.
- Phiên upload cũ giữ cấu hình CORS từ lúc tạo, cần tạo phiên mới. ZIP creator vừa chọn 12.227 byte khác bản đóng gói sẵn 164.530 byte; dùng bản trong test-results/rubik-upload-20261113 để có thư viện Three.js cục bộ.
- Sau sửa CORS: mvnw verify tiếp tục đạt 115 tests, 0 failures/errors/skipped; Docker image build thành công, API healthy, doctor 9/9. Backend local đã dùng bản sửa; chờ creator tạo phiên mới để nghiệm thu complete/scan/HTML5 từ UI.

## Retest upload từ giao diện

Creator tạo phiên mới và UI báo nhận file. DB/worker xác nhận đã qua complete và quét ClamAV, sau đó từ chối khi xử lý HTML5 với reason=HTML5_INDEX_REQUIRED; release chuyển DELETE_PENDING theo quy trình cleanup. ZIP được chọn vẫn là bản 12.227 byte, thiếu index.html ở gốc, không phải package đã chuẩn bị. Không đổi trạng thái DB hoặc bỏ qua bước kiểm tra ZIP để cho bản sai đi tiếp.

Đã sao chép package hợp lệ sang Desktop với tên GAVIX_RUBIK_READY.zip để tránh nhầm hai ZIP cùng tên. Bản này 164.530 byte, SHA-256 khớp package trước đó; ba entry gồm index.html ở gốc, assets/three-r128.min.js và licenses/three-LICENSE.txt; kiểm CRC không lỗi. File HTML/ZIP gốc của người dùng giữ nguyên. Đang chờ upload đúng package để kiểm chứng HTML5 ready và AWAITING_REVIEW; chi tiết trạng thái lưu trong test-results/studio-local-setup/rubik-live-acceptance.json.

## Kết quả tiếp theo và bỏ ràng buộc tên HTML

Sau lần trên, đã sao lưu rồi sửa chính ZIP Desktop mà creator chọn để chứa thư viện Three.js cục bộ. Creator upload lại qua UI; bản 162.488 byte đã qua scan và HTML5, `AWAITING_REVIEW`, `html_ready=true`. Đối chiếu Drive size/hash, owner-only và từng asset giải nén đều đạt; gateway từ chối game chưa duyệt, public catalog chưa có game. Bằng chứng: `test-results/studio-local-setup/rubik-live-verified.json`.

Theo yêu cầu mới, đã bỏ điều kiện bắt buộc creator đặt tên `index.html`; hệ thống tự nhận diện HTML duy nhất và giữ nguyên đường dẫn. Xem [thay đổi, 121 backend tests và kiểm chứng browser](CHANGES_HTML_ENTRY_2026-11-13.md). Các trạng thái chờ upload ở mục trước là lịch sử kiểm thử, không phải trạng thái hiện tại. Luồng moderator/phát hành/thu hồi/restore live vẫn chưa nghiệm thu xong.
