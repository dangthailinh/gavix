# GAVIX — Testing và acceptance gates

Trạng thái: các gate toàn MVP dưới đây vẫn là chiến lược kiểm thử. Authentication API đã có integration suite; Docker cung cấp database test cô lập và script smoke HTTP/SMTP/S3/scanner. Lệnh chạy ở [DOCKER.md](DOCKER.md), bằng chứng Docker ở [verification/docker-local.md](verification/docker-local.md); báo cáo kiểm chứng tài liệu ban đầu ở REVIEW.

## 1. Mức kiểm thử và ownership

| Mức | Công cụ dự kiến | Nội dung | Owner |
|---|---|---|---|
| Unit/domain | JUnit5, web Vitest, gateway Vitest | State transition, quota, cursor, i18n/error mapping | Module owner |
| Integration | Spring Boot Test + Testcontainers PostgreSQL, S3 fixture | FK/unique/transaction, session/CSRF, lease/retry | D2 |
| Contract | OpenAPI lint + response/schema validation + generated client check | FE/BE cùng schema/status/errors | D2 primary, D1 review |
| Browser/E2E | Playwright Chromium/Firefox/WebKit + thiết bị thật | Upload, sandbox, navigation, vi/en, accessibility | D1 primary, D2 hỗ trợ setup |
| Security | Corpus archive, IDOR/CSRF suite, ZAP baseline có kiểm soát, dependency/secret scan | Trust boundaries và abuse cases | D2 |
| Load/soak | k6 hoặc công cụ tương đương | API/query/queue/gateway theo budget | D2; D1 web metrics |
| Operations | Restore/rollback/revoke drills | Sự cố thực tế và runbook | D2; D1 smoke |

Không đặt coverage100% làm mục tiêu máy móc. Domain state/quota/auth bắt buộc test cả nhánh âm/race; UI test hành vi thay vì snapshot hàng loạt. Test không được mock đi ranh giới chính đang kiểm tra. Local S3 emulator không chứng minh semantics R2 conditional PUT/CORS/cache.

## 2. Test fixtures bắt buộc

Corpus hợp lệ: HTML/JS đơn giản có inline script; ES modules + fetch JSON; game có audio; game mobile touch; WASM single-thread nhỏ; game có absolute-root paths. Tất cả fixture có quyền sử dụng, file manifest/hash, không dùng game tải trái phép từ Internet.

Corpus từ chối: thiếu index; ZIP corrupt/encrypted; traversal Unix/Windows/encoded; duplicate/case/Unicode collisions; symlink; nested ZIP; oversized entry/count/depth; ZIP bomb an toàn trong tài nguyên bounded; EICAR test marker theo quy trình antivirus; HTML/SVG giả ảnh; source hash thay đổi. Không chạy malware thật trên máy developer.

Account matrix: guest, unverified, verified player, creatorA/B, moderator, suspended, admin. Origin matrix: app, public releaseA/B, preview, origin IP, raw R2 URL. Không dùng session production trong test.

## 3. Gates theo phase

| Phase | Acceptance định lượng/hành vi | Bằng chứng phải lưu | Ai ký |
|---|---|---|---|
| P0 — chốt thiết kế | A01–A09 được quyết định; contract cho auth/catalog/upload/release/community; spike conditional upload/preview/CSP/cache control có kết luận | ADR cập nhật, contractfixtures, spike reports | Chủ sản phẩm + D1/D2 |
| P1 — nền tảng | Clean checkout build/test được; auth/session/CSRF chạy; role guard và locale shell hoạt động | CI run, auth integration report, browser screenshots | D1/D2 |
| P2 — catalog/studio | Guest search/detail; creator tạo draft; metadata/ảnh có kiểm tra; draft không xuất hiện public | Contract tests, E2E ownerA/B, responsive/vi-en checks | D1/D2 |
| P3 — upload/play | Direct upload không qua VPS; corpus hợp lệ hoạt động; corpus xấu bị từ chối; preview có expiry; gateway không đọc quarantine | R2 staging traces, sandbox tests, scan limits report | D2 primary, D1 browser |
| P4 — phát hành/cộng đồng | Approval snapshot, publish retry, rollback version, library/review/comment/follow/report hoạt động; revoke không bypass cache | Race tests, E2E full journey, audit report | D1/D2 + moderator |
| P5 — production readiness | Đạt SLO dưới tải chuẩn; restore/rollback thực tế; không còn security blocker; beta có creator độc lập | Load report, restore report, security review, beta sign-off | Chủ sản phẩm + D1/D2 |

## 4. Workload và mục tiêu đo

Đây là acceptance target, chưa phải kết quả benchmark. Dùng staging tương đương cấu hình production; ghi region, cấu hình máy, commit, dataset, network profile và tool version trong report.

- Dataset: 10.000 game, 50.000 review, 100.000 comment, đủ hai locale và trạng thái private/suspended; dữ liệu synthetic.
- API: 50 request/giây trong 30 phút, 80% catalog/read và 20% auth/community/studio metadata; không tính asset game. p95 read≤400 ms, mutation≤700 ms, HTTP5xx<1%; tách warm/cold cache và DB query timings. Rate-limit responses báo riêng, không che thành công giả.
- Concurrency: 200 browser/session chơi synthetic tải asset qua gateway; không suy từ con số này ra200 request/giây API. Khởi động đồng loạt và steady state phải đo riêng; giới hạn chi phí test và dùng artifact sở hữu.
- Upload: 2 creator upload 100 MiB song song trong khi API chịu tải chuẩn; số byte game qua web/API/VPS origin phải bằng0, trừ scan worker tải từ R2. Queue có worker concurrency1; p95 từ complete đến REVIEW-eligible≤5 phút cho corpus đại diện; ghi backlog và kích thước file.
- Web: trang discover/detail mẫu mobile lab LCP≤2,5s, CLS≤0,1, INP mục tiêu≤200 ms khi có field data đủ mẫu; lab interaction timing không được gọi là field INP. Dùng4G profile được ghi rõ; game UGC không nằm trong budget bundle platform.
- Game: fixture 5 MiB trên đường truyền20 Mbps/RTT80 ms tải tới trạng thái chơi được≤5s trong điều kiện test; không hứa mọi game100 MiB đều đạt5s.
- Revoke: warm cache rồi disable; request mới bị chặn≤60s từ R2 tombstone confirmed; đo ít nhất 3 điểm mạng. Kiểm tra304, Range, query, URL trực tiếp và origin bypass.
- Soak: 2 giờ ở tải nền, không tăng memory không giới hạn; disk/temp cleanup hoạt động; DB pool không cạn. Không cần lặp soak sau mỗi thay đổi UI nhỏ.

## 5. Failure injection

Kill worker giữa scan, giữa ghi artifact và DB commit, giữa control enable và current pointer; replay completion/publish; duplicate job/lease expired; reject late stale generation; R2 timeout; scanner unavailable; definitions stale; email provider lỗi; DB restart; rate-limit/quota race. Hệ thống phải recover bằng retry/reconcile hoặc báo failure rõ, không tự public nội dung chưa duyệt.

Test auth reset token dùng lại/expired, enumeration, CSRF game origin, IDOR mọi target, session fixation và role revoke. Test metadata XSS trong Markdown, image polyglot, query injection. Kiểm tra permission game trong iframe và mở trực tiếp, storage isolation A/B, Service Worker bị chặn và postMessage giả mạo.

## 6. Release evidence và Definition of Done

Mỗi task DONE phải có deliverable, focused tests hoặc kiểm tra phù hợp, review người còn lại, docs/contract được cập nhật nếu đổi hành vi. Mock demo không thay integration thật; passing unit tests không thay kiểm tra browser của iframe/CORS. Không ghi PASS khi chưa chạy.

P5 lưu report vào `docs/verification/` sau implementation: commit/config, lệnh chạy, thời điểm, môi trường, dữ liệu, kết quả, artifact screenshot/log đã redact, known limitations và owner remediation. Cổng production không được thông qua nếu backup chỉ được tạo mà chưa restore hoặc revoke chưa được thử với cache warm.

## 7. Kiểm tra bộ kế hoạch hiện tại

Trong bước tài liệu chỉ kiểm tra file bắt buộc, relative links, task metadata/dependency DAG, coverage yêu cầu, consistency schema/API/state và snapshot bàn giao. Không chạy application test, security scan runtime hay benchmark vì chưa có implementation. Kết quả kiểm tra tài liệu được ghi trong REVIEW.
