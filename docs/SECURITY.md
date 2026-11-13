# GAVIX — Security và kiểm duyệt

**Drive beta bổ sung:** kiểm soát đã viết và giới hạn nghiệm thu ở [DRIVE_STORAGE.md](DRIVE_STORAGE.md): private folder/file, token server-only, session capability mã hóa, role/owner/CSRF, quota, bounded ClamAV stream, manual review, asynchronous delete. Live OAuth/CORS/ClamAV signatures còn gate cấu hình; không xem pass fixture tests là production security approval. Drive download là public link sau duyệt, không thay thế gateway cách ly HTML5 theo baseline dưới đây.

Trạng thái: thiết kế kiểm soát; chưa có pentest hoặc bằng chứng hệ thống đã an toàn. Owner D2; D1 chịu trách nhiệm UI, session handling, render nội dung và iframe integration. Các kiểm soát dưới đây là yêu cầu release, không phải tính năng tùy chọn bỏ khi trễ lịch.

Account slice có bằng chứng kiểm thử riêng tại [ACCOUNT_UI_REVIEW.md](ACCOUNT_UI_REVIEW.md). Password/reset flow của baseline chưa được triển khai; OAuth Google/GitHub được ưu tiên theo yêu cầu mới. Không suy pass toàn bộ security gate từ các test local này.

## 1. Tài sản và threat model

Tài sản cần bảo vệ: tài khoản/session, quyền moderator, artifact người khác, tính nguyên vẹn release, dữ liệu cá nhân, quota/chi phí, sự sẵn sàng của máy chủ và thiết bị người chơi. Uploader, nội dung AI sinh ra, ZIP, metadata, browser và webhook đều là nguồn không tin cậy.

| Ranh giới | Tấn công/STRIDE | Kiểm soát bắt buộc | Kiểm chứng |
|---|---|---|---|
| Browser → API | Giả danh, CSRF, IDOR, mass assignment | Session/CSRF; owner/role check; DTO whitelist; DB uniqueness | Đổi ID của user/game/upload; mutation từ game origin phải thất bại |
| Browser → R2 | Đánh cắp URL, overwrite, upload quá cỡ | TTL/key/operation giới hạn; signed create-only header; quarantine; quota và cleanup | Replay PUT, sửa header, upload lớn hơn khai báo |
| ZIP → extractor | Zip Slip, zip bomb, symlink, parser exploit | Sandbox không mạng; path validation; cap bytes/time/files; không execute | Corpus traversal/nested archive/symlink/corrupt/EICAR |
| Scan → publish | Thay bytes sau scan, bypass review | Immutable key/hash/manifest; snapshot approval; generation/fencing | Race overwrite, stale worker, stale approval |
| Game → platform | XSS, cookie theft, phishing, navigation | Registrable domain riêng; CSP sandbox; API không CORS tới game; không truyền session | JS truy cập parent/cookie/API; tab và URL trực tiếp |
| Game A → game B | Storage/Service Worker pollution | Origin riêng mỗi release; worker-src none; không secrets trên game domain | Hai game độc lập; SW registration phải fail |
| Cache → người chơi | Serve lại nội dung bị cấm | Gate trước cache/304; TTL control có giới hạn; tombstone generation | Cache warm rồi revoke, thử nhiều điểm mạng |
| Moderator → admin | Leo thang đặc quyền, hành vi không thể truy vết | MFA perimeter + role; audit append-only; cấm tự duyệt | Gọi API trực tiếp/bypass origin, session role stale |
| Dependency/CI → prod | Secret leak, package độc hại | Lockfile, review scripts, scan image/SBOM, least privilege CI | Gitleaks/dependency scan, protected environment |

## 2. Authentication, authorization và session

Hash password bằng Argon2id qua thư viện được duy trì; benchmark chi phí theo cấu hình máy đích, không copy tham số vượt RAM làm login DoS. Session TTL idle 30 phút, absolute 7 ngày cho user; admin idle 15 phút, absolute 8 giờ. Reset password/suspend/đổi role thu hồi toàn bộ session. Không đưa password, session, verification token hoặc signed URL vào analytics.

Mọi mutation có CSRF, xác thực Origin và resource authorization; SameSite cookie không thay thế CSRF. GET không gây thay đổi state. CORS API chỉ same-origin, không cho `*.gavix-play...`, `null` hoặc `*` với credentials. Các response cá nhân no-store; `Vary` và middleware không làm lộ session qua cache.

Rate limit khởi điểm: login 5 thất bại/15 phút theo account và 20/IP; registration/reset 5/giờ/IP; comment 10/phút/user; report 5/giờ/user; create upload 10/ngày/creator +2 session concurrent. Trả429/Retry-After. Không khóa account vĩnh viễn chỉ do IP dùng chung. API singleton có limiter local và quota durable DB; scale nhiều replica phải chuyển limiter dùng shared state trước khi bật replica mới.

Admin/moderation dùng Cloudflare Access với IdP buộc MFA, cộng với role của GAVIX. Bảo vệ cả `/vi/moderation*`, `/en/moderation*` và `/api/v1/admin/*`; direct IP/origin không bypass. Backend xác minh Access JWT issuer/audience/expiry/signature và ánh xạ danh tính Access với tài khoản moderator, không tin header email trần. Nếu chưa triển khai/kiểm thử perimeter, admin không được public. [Cloudflare Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/).

## 3. Upload: không tin filename, MIME hoặc client hash

Policy mặc định nằm trong PRODUCT/API; backend là nguồn policy. Game ZIP magic bytes, cấu trúc archive và toàn bộ output phải được kiểm tra. Các giới hạn cấu hình áp dụng lên bytes thực đọc, không chỉ metadata ZIP. OWASP khuyến nghị nhiều lớp kiểm tra và tính cả kích thước sau giải nén. [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

1. Chỉ creator verified được issue upload, target thuộc owner. Key do server sinh; filename chỉ để hiển thị đã sanitize.
2. Presign TTL 5 phút, session30 phút; create-only `If-None-Match: *` phải nằm trong signed headers. Không ký quyền list/read/delete tùy ý. Browser không nhận credential dài hạn.
3. Reserve quota atomically trước cấp URL. Check HEAD size/type sau completion; mismatch reject. URL PUT không được quảng cáo là hard pre-ingress size enforcement: file quá cỡ vẫn có thể vào bucket trước khi kiểm tra.
4. Conditional immutable upload ngăn đổi bytes sau HEAD/scan. Backend chỉ đọc key gắn session; worker hash bytes thật và gắn manifest. Không xóa source rồi tái dùng key.
5. Upload đến muộn sau expire/cancel vẫn phải được janitor xóa; URL hết hạn không đảm bảo request đang upload đã bị ngắt. Lifecycle và reconciliation lặp lại xử lý object tái xuất hiện, luôn từ chối logical session terminal.
6. Khi abuse làm tăng bytes/cost, ngừng issue URL cho creator, revoke creator role, quét orphan và cân nhắc gateway upload có hard byte cap ở phase sau. Direct upload không có phép thu hồi một URL riêng tức thời ngoài expiry/điều kiện; đây là rủi ro còn lại được chấp nhận có kiểm soát trong beta giới hạn creator.

## 4. Giải nén và scan

- Từ chối absolute path, `..`, backslash, NUL/control chars, colon, URL encoding traversal, path depth vượt 12, path dài quá240; normalize Unicode nhất quán; từ chối duplicate path sau normalize/case-fold để tránh hành vi khác Linux/Windows.
- Từ chối symlink/hardlink/device entry, encrypted ZIP, nested archive, script/server executable (`.exe`, `.dll`, `.sh`, `.bat`, `.php`, `.jar`, ...), file không trong allowlist. Giới hạn thực đọc100 MiB ZIP/500 MiB output/2.000 entries/100 MiB một file và tỷ lệ100: 1.
- Extension allowlist HTML/CSS/JS/MJS/JSON/WASM/TXT, PNG/JPG/JPEG/WebP/GIF, OGG/MP3/WAV/MP4/WebM, WOFF/WOFF2/TTF; MIME phải do server ánh xạ và xác minh kiểu phù hợp. Không SVG/HTML avatar. Extension `.data` chỉ thêm bằng thay đổi policy sau corpus test; không mặc định cho mọi binary.
- JS/HTML là nội dung active được chủ động hỗ trợ, không thể xác định “an toàn” bằng magic bytes hoặc regex. Scan malware là một lớp, không chứng nhận mã vô hại. Không chạy game, npm, shell hoặc installer để kiểm tra.
- Scan source và file extracted. Khi scanner không sẵn sàng, definitions quá24h, kết quả bị truncate/size-limit/time-limit hoặc engine error: verdict ERROR, không coi CLEAN. Timeout đề xuất120 giây/job, cấu hình sau benchmark; cap temp disk2 GiB/job và tối đa 1 job scanner/host ban đầu.
- Sandbox non-root, read-only root filesystem, dropped capabilities, no-new-privileges, PID/CPU/RAM limit, seccomp/AppArmor khi có; không network/DB/secrets/Docker socket. Orchestrator và scanner là hai trust boundary, không đặt toàn bộ credential vào container parser.
- Scanner definitions được cập nhật qua tiến trình riêng có egress allowlist; không mở outbound cho job giải nén. Cleanup temp trên success/failure/kill; host alert disk70/85%.
- Ảnh cover/screenshots phải decode/re-encode, strip metadata, giới hạn 4.096×4.096 và tổng 16 megapixel, source≤5 MiB. Chính decoder cũng chạy sandbox; reject ảnh gây decompression bomb.

## 5. Sandbox HTML5 và giới hạn trình duyệt

Iframe dùng `sandbox="allow-scripts allow-same-origin allow-pointer-lock"`, tuyệt đối không cùng origin platform. `allow-same-origin` giữ ES modules/fetch asset/local storage hoạt động trên origin game riêng; nó không cho phép game truy cập platform. MDN cảnh báo tổ hợp scripts+same-origin nguy hiểm khi frame cùng origin với parent. [MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe).

Headers baseline trên mọi HTML của game, kể cả truy cập URL trực tiếp:

```text
Content-Security-Policy:
  sandbox allow-scripts allow-same-origin allow-pointer-lock;
  default-src 'none';
  script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob:;
  media-src 'self' blob:;
  font-src 'self';
  connect-src 'self';
  worker-src 'none';
  frame-src 'none';
  object-src 'none';
  base-uri 'none';
  form-action 'none';
  frame-ancestors https://APP_DOMAIN;
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()
```

Đây là policy mẫu để spike, không phải config triển khai nguyên văn: thay APP_DOMAIN bằng origin thật; kiểm tra browser support cho directive. Preview có cùng chính sách. CSP sandbox phải là HTTP header, không dựa vào meta tag trong file creator. [MDN CSP sandbox](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox).

Không cấp `allow-top-navigation`, `allow-popups`, `allow-forms`, `allow-downloads`. Request đăng ký Service Worker bị từ chối bằng policy và header check; no legacy SW vì hostname release không reuse. Không wildcard CORS giữa các game. Cookie trên game domain nếu game tự tạo không có giá trị auth; gateway bỏ Cookie khỏi key/cache và không forward tới platform. Không dùng `document.domain`; test Origin-Agent-Cluster nếu cần tăng isolation và browser support.

Parent không nhận message game như instruction. Nếu triển khai message READY/RESIZE, kiểm tra `event.source === iframe.contentWindow`, origin đúng hostname, schema/size/frequency; không `eval`, không chuyển message thành API mutation hoặc redirect tùy ý.

**Giới hạn cần nói đúng:** iframe/CSP không cung cấp hard quota CPU/GPU/RAM cho JS của game. Browser có thể treo tab; nút Stop hủy iframe, timeout mềm và report giúp giảm tác động, không bảo đảm khống chế được mọi game. CSP hạn chế subresource/network API nhưng không bảo đảm cấm mọi kiểu điều hướng chính iframe hoặc hành vi browser exploit. Không đặt dữ liệu nhạy cảm trong frame; kiểm duyệt hành vi/phishing vẫn bắt buộc.

## 6. Moderation và quyền nội dung

Quét kỹ thuật READY → creator tạo snapshot → người duyệt kiểm gameplay, metadata, quyền sử dụng, nội dung cấm và rủi ro lừa đảo → APPROVED/REJECTED. Mọi bản cập nhật public đều qua review. Creator không được sửa snapshot đã submit; sửa draft tạo release mới. Không cho admin “force publish” file chưa CLEAN.

Queue có trạng thái, owner xử lý, lý do và thời điểm; mục tiêu beta xử lý trong 2 ngày làm việc khi có moderator được phân công, không phải SLA tự động. Report ưu tiên malware/phishing/account compromise; tạm suspend khi có bằng chứng phù hợp, log decision; quy trình khiếu nại thủ công qua kênh support được chủ dự án công bố.

Creator phải khai báo quyền phân phối game và tài nguyên, nhãn AI assistance và nội dung phù hợp chính sách. Trước public beta, chủ sản phẩm cần phê duyệt Terms, Privacy, nội dung cấm, age policy, xử lý copyright và yêu cầu xóa dữ liệu theo thị trường mục tiêu. Tài liệu này không khẳng định đã đáp ứng một bộ luật cụ thể.

## 7. Kill switch và chống race

- Suspend DB trước để chặn link/play request mới. Queue control tách scan, ưu tiên revoke. API trả pending cho tới khi tombstone trên R2 được xác minh.
- Gateway check control tuổi≤30s trước **mọi** asset cache hit/conditional304/range response. Target chặn request mới≤60s từ authoritative tombstone; test tại ≥3 vị trí mạng, cả cache cold/warm.
- CAS control object + generation monotonic; stale job không được hồi sinh release sau revoke. Tombstone không GC theo lifecycle artifact.
- R2/control lỗi: bản control còn thời hạn dùng đến hạn; sau đó fail closed. Không `stale-if-error` hoặc `stale-while-revalidate` cho authorization record.
- Cache bytes được phép giữ sau revoke nhưng không được phục vụ. Xóa object/purge chỉ là defense-in-depth; không coi cache purge là security boundary duy nhất.
- Không thể thu hồi bytes đã tải/copy hay dừng mọi tab đang chơi. Platform có thể poll availability30s và tháo iframe trong app, nhưng đây là UX hỗ trợ, không phải enforcement đối với khách truy cập URL trực tiếp.

## 8. Secret, supply chain và origin hardening

Token R2 tách theo bucket/service, tối thiểu quyền; API không có quyền publish bytes public trực tiếp, scanner không có credential; gateway chỉ đọc artifacts/control. Staging/prod dùng account/bucket/keys riêng. Secret nằm CI environment/host secret store, không `.env` commit. Nếu token lộ phải rotate, không chỉ xóa log.

Lock pnpm/Maven/plugin/container digest; review dependency scripts, pin CI actions theo SHA, scan source/image/dependency, lập SBOM. Không tự `audit fix --force`. Phát hiện High/Critical reachable phải fix hoặc có mitigation và người chịu trách nhiệm trước release; không bỏ test thất bại để qua CI.

Origin chỉ mởHTTPS qua CDN/tunnel được xác thực; PostgreSQL/scanner/actuator không public; SSH key và restricted management network. Proxy trust forwarding header chỉ từ CDN/proxy tin cậy; chống IP spoof bypass rate limit. Log có requestId, event code, latency nhưng không full body hoặc signed URL.

## 9. Acceptance bắt buộc trước production

Không còn finding Critical/High có thể khai thác chưa xử lý; mọi ownership test pass; corpus ZIP xấu bị chặn; scanner fail closed; scan+review gắn đúng bytes/snapshot; direct public R2 không truy cập được; admin MFA không bypass; revoke sau cache warm đạt SLO thử nghiệm; DB/object restore không làm nội dung bị cấm sống lại; credential không có trong bundle/source/log. Bằng chứng cụ thể được lưu trong báo cáo P5, không đánh dấu đạt chỉ vì checklist này đã viết.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.
