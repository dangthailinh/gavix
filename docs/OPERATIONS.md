# GAVIX — Infrastructure, performance và chi phí

Trạng thái: đã có [Docker local](DOCKER.md) cho mã nguồn hiện tại và dependencies; phần staging/production dưới đây vẫn là kế hoạch, chưa mua dịch vụ hoặc cấu hình cloud. D2 owner, D1 owner performance/SEO của web.

## 1. Topology cho startup nhỏ

| Môi trường | Thành phần | Ghi chú |
|---|---|---|
| Local | Web/API + PostgreSQL + local S3-compatible test fixture, mock mail, scanner profile tùy nhu cầu | Docker Compose; không dùng dữ liệu production |
| Staging | Cùng artifact/image production; DB/bucket/key/domain riêng | Có R2 thật và domain HTTPS thật để test CORS/cache/isolation; emulator không đủ |
| Production app host | Linux VM khoảng 4 vCPU/8 GiB: proxy, Next.js, Spring API/control worker, PostgreSQL | Điểm khởi đầu để benchmark, không cam kết capacity; DB private network |
| Production scan host | VM khoảng 2 vCPU/4–8 GiB: ingestion orchestrator, scanner/extractor sandbox | Scan concurrency1; DB qua private tunnel/network, không mở5432 public |
| Edge/storage | Cloudflare DNS/TLS, game gateway Worker, R2 Standard private | Không serve game bytes qua app host |
| Ngoài VM | Transactional mail, uptime check/log sink vừa đủ, backup độc lập | Cần xác minh region/terms/deliverability |

Ngân sách RAM sơ bộ app host: JVM2 GiB, Next.js1 GiB, PostgreSQL2 GiB, OS/proxy/monitor1 GiB, headroom2 GiB. Scan host phải đo RAM engine/definitions; không gộp ClamAV vào API host production chỉ để giảm một VM. Docker là isolation vận hành, không phải bằng chứng chống mọi kernel escape; xử lý input thù địch vẫn cần sandbox và host riêng.

Không có HA ở cấu hình tối giản. App host/DB hỏng thì control-plane gián đoạn; game đã publish có thể tiếp tục lấy R2/control ở edge nếu các dịch vụ đó còn hoạt động. Availability mục tiêu ban đầu99.5%/tháng cho platform sau khi đo, không quảng cáo99.99%. Managed DB/replica là lựa chọn khi ngân sách và yêu cầu uptime thay đổi.

## 2. Phân phối game và performance

Upload R2 direct, download R2 qua gateway. VPS chỉ xử lý metadata/query và điều phối; scanner tải file một lần mỗi job, không một lần mỗi người chơi. Worker stream object body, không gom cả file vào RAM. GET/HEAD và một byte range chuẩn có thể hỗ trợ sau test; từ chối multi-range/invalid range, không buffer file lớn để tự tạo response.

Cache bytes7 ngày ở edge; browser revalidate theo ARCHITECTURE để revoke còn tác dụng. Không dùng query bất kỳ làm key tạo cache explosion. Cho query phục vụ logic trong JS nếu game dùng, nhưng path-to-object không phụ thuộc query; mọi query nhạy cảm preview bị cấm ở public route. Asset MIME đúng; no auto index/fallback arbitrary `index.html` trên path không tồn tại.

Platform: SSR trang public để SEO, cache **public JSON/projection**30s, auth/private no-store. HTML có nonce CSP không shared-cache trong baseline; tránh reuse nonce hoặc mismatch CSP/body. D1 đặt image sizes/lazy loading, pre-generate cover320/640/1280 px ở ingestion; không resize ảnh của người dùng trên Next.js theo từng request. Không chặn tương tác bằng gallery/video nặng.

API: connection pool bắt đầu10/API và 4/background (tổng dự kiến≤20), request timeout5s, DB statement timeout2s cho public query, worker IO timeout riêng. Catalog query có projection, keyset cursor, tránh N+1. Job polling2s với index partial, batch nhỏ; không giữ lock suốt scan. Pagination không tải toàn bảng rồi filter bằng Java.

## 3. Sizing có thể kiểm chứng

Giả định beta: 100.000 lượt mở game/tháng ×40 asset/lượt ≈4 triệu request asset; cộng media/HEAD/control/traffic khác dùng budget 5 triệu Worker requests. Nếu trung bình20 MB/lượt thì khoảng 2 TB dữ liệu phân phối/tháng. Không dùng số này để suy ra concurrency hay request rate đỉnh.

Số R2 Class B gần đúng = cache miss asset + control reads + HEAD/metadata/reconcile. Control record cache theo release/POP, không theo mỗi người chơi; cache eviction, cold start và burst có thể làm số read cao hơn lý tưởng `activeReleasePopSeconds/30`. Theo dõi thực tế, không giả định cache hit100%.

Tải thử trước launch: dataset 10.000 game, 50.000 review; API 50 request/giây 30 phút, mix80%read/20%auth-community-studio; tách khỏi test 200 concurrent game sessions ở edge với fixture 20 MB/40 assets. Scanner test 20 ZIP hợp lệ liên tiếp và corpus xấu riêng, không đồng thời chạy abuse test không giới hạn trên cloud. Mục tiêu/passing criteria trong TESTING.

## 4. Giá dịch vụ đã đối chiếu và dự toán

Đối chiếu ngày 12/11/2026. Chọn R2 **Standard**, không dùng Infrequent Access cho game thường xuyên đọc. Bảng dưới là giá niêm yết tham chiếu, kiểm tra lại trước mua. [R2 pricing](https://developers.cloudflare.com/r2/pricing/), [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).

| Khoản | Tham chiếu |
|---|---|
| R2 storage | 0,015 USD/GB-tháng; free10 GB-tháng |
| R2 Class A | 4,50 USD/triệu; free1 triệu/tháng |
| R2 Class B | 0,36 USD/triệu; free10 triệu/tháng |
| R2 egress | Không tính phí egress của R2; dịch vụ gắn thêm vẫn có phí |
| Workers Paid | Base5 USD/tháng; gồm 10 triệu request và 30 triệu CPU-ms |
| Workers vượt quota | 0,30 USD/triệu request; 0,02 USD/triệu CPU-ms |

R2 làm tròn đơn vị billable lên; free tier tính theo account, không nhân cho từng bucket/môi trường. Công thức dự trù R2: `ceil(max(S-10,0))*0.015 + ceil(max(A-1e6,0)/1e6)*4.50 + ceil(max(B-10e6,0)/1e6)*0.36`, S là GB-month và A/B là operation/tháng. Đây là mô hình ngân sách, hóa đơn thực theo provider và các dịch vụ đã bật.

Worker gateway đọc R2 **không được coi là Workers Static Assets miễn phí**. Mọi request vào handler, kể cả asset cache hit theo thiết kế, tính request và có CPU; không bật Workers Caching bypass gate.

| Kịch bản tháng | R2 S/A/B | Worker request/CPU giả định | R2 | Worker | Storage + gateway |
|---|---|---|---:|---:|---:|
| Beta | 100 GB; 0,05m A; 0,5m B | 5m requests ×3 ms | 1,35 | 5,00 | 6,35 USD |
| Tăng trưởng để lập ngân sách | 500 GB; 2,2m A; 25m B | 40m requests ×3 ms | 21,75 | 15,80 | 37,55 USD |

Giá trị3 ms/request chỉ là giả định cần đo, không benchmark. Dung lượng tính cả ZIP nguồn, artifact đã giải nén, version cũ, ảnh và backup nếu chung account; không tính chỉ file ZIP upload.

Các khoảng dưới là **ngân sách nội bộ**, chưa phải báo giá nhà cung cấp:

| Hạng mục tháng | Khoảng dự kiến USD |
|---|---:|
| App VM có PostgreSQL | 25–45 |
| Scanner VM | 12–25 |
| Staging giới hạn giờ chạy | 5–15 |
| Backup độc lập | 5–10 |
| Email + monitoring + domain quy đổi tháng | 2–25 |
| R2 + Worker beta | khoảng 6–15 |
| Tổng cơ sở | khoảng 55–135 |
| Budget vận hành beta có dự phòng | **70–160** |

Chưa gồm thuế, phí IdP/MFA/Access nếu vượt gói, WAF trả phí, region premium, nhân sự kiểm duyệt, development, tư vấn chính sách và marketing. Nếu quote VM/DB/Access thực vượt budget thì cắt scope/tăng budget, không bỏ isolation/backup. Managed DB có thể thêm20–60+ USD/tháng như khoản dự phòng cần lấy quote, không cộng ngầm vào phương án hiện tại.

## 5. Scale và kiểm soát chi phí

| Tín hiệu đo được | Hành động trước | Chưa cần làm |
|---|---|---|
| p95 API >400 ms hoặc DB CPU>70% liên tục 15 phút dưới tải hợp lệ | EXPLAIN, index, giảm N+1, pool, nâng VM | Chia microservice |
| Tuổi job ingest p95>5 phút trong 1 giờ, scanner CPU/RAM bão hòa | Nâng scanner rồi tăng worker có lease; quota/backpressure | Kafka |
| Session/limiter làm DB nóng hoặc cần≥2 API replicas | Đánh giá Redis session/cache/limiter, load test lại | Redis chỉ để “đủ stack” |
| Database cần HA/PITR/ops vượt khả năng2dev | Managed PostgreSQL, restore drill, budget mới | Replica đọc khi write/query vẫn là vấn đề |
| Gateway/R2 request vượt budget, cache hit<85% với corpus ổn định | Sửa key/asset count/negative cache; edge rate limit | Proxy game qua VPS |
| App CPU>70%, memory>80% sau tối ưu | Scale vertical; sau đó≥2 web/API với cache coordination | Autoscaling/Kubernetes ngay |

Alert spend50/80/100% budget; alert upload bytes bất thường, tỷ lệ malformed host/path, 404 và cache miss. Edge rate limiting theo IP/host, soft quota theo creator/game và kill switch issue-upload. Random host/path attack không được tạo unbounded cache key hoặc DB query; validate trước R2 và giới hạn request. Budget alert không phải hard spending cap; nếu cần cap cứng phải thiết kế admission/rate enforcement và chấp nhận giảm availability.

## 6. CI/CD dự kiến

PR gates: contract lint/breaking diff; web typecheck/lint/unit/build; Java format/unit/integration bằng Testcontainers; gateway unit/integration; targeted Playwright; secret/dependency/container scan. Job dùng path filter nhưng thay contract/security/shared config phải chạy cả hai phía. Không cho fork PR truy cập secrets.

Build một lần, image tag SHA + digest, SBOM, artifact immutable. Khi có quyền triển khai: deploy staging, migration expand, smoke/contract/security check, user acceptance. Production dùng protected environment và thao tác phê duyệt của chủ dự án; trong lần lập kế hoạch này không có pipeline nào được tạo/chạy.

MVP single app instance dùng rolling replacement có maintenance window ngắn; không hứa zero downtime. Trước rollout backup, deploy schema tương thích, khởi động image mới, readiness thành công mới chuyển route. Fail health/error tăng thì trả về image digest trước; migration destructive không rollback tự động. Gateway release/config và API/image đều phải có bản rollback riêng.

## 7. Observability

Log JSON structured: time, level, service, requestId, resourceId, errorCode, duration; không user email, IP đầy đủ mặc định, query signed URL hoặc preview host token. Metric: request rate/error/latency; DB pool/slow queries; job depth/oldest/attempts; scan verdict/time; storage used/reserved/orphan; control-generation lag; publish/revoke duration; gateway hits/misses/denials/bytes; email delivery failure.

Readiness kiểm DB và cấu hình cần thiết cho API, không đợi scanner khỏe để cho phép đọc catalog. Health public chỉ yes/no; details/actuator private. Alert: 5xx>2%/5min, p95>1s/10min, disk>85%, definitions>24h, oldest revoke job>30s, control mismatch>60s, backup quá24h, cert sắp hết hạn. D2 nhận primary, D1 backup cho UI; chủ dự án phải chỉ định người trực sau launch.

## 8. Backup, recovery và sự cố

Mục tiêu ban đầu **RPO≤24h, RTO≤4h**; đây là target phải restore drill, không HA guarantee. PostgreSQL daily encrypted backup ra tài khoản/bucket backup độc lập quyền, retain14 ngày + tuần 8 tuần; key mã hóa tách backup. Artifact đang tham chiếu và manifest được backup/inventory hằng ngày. R2 durability không thay backup chống nhầm lệnh hoặc tài khoản bị xâm nhập.

Restore runbook: dừng publish/upload → chọn backup/manifest → restore DB trên host sạch → xác minh artifact hashes/references → mặc định distribution disabled → đối chiếu tombstone/revocation log mới hơn backup → chỉ enable release được kiểm duyệt và chưa revoke → smoke → mở traffic. Giữ revocation audit ngoài backup DB hằng ngày để restore snapshot cũ không hồi sinh game bị cấm.

Sự cố malware: suspend → chờ/kiểm edge disable → cô lập source và giữ bằng chứng phù hợp → thu hồi preview/token → xem phạm vi cùng hash → kiểm log → thông báo người phụ trách qua quy trình vận hành. Mất R2/control: fail closed sau TTL, thông báo unavailable; không fallback sang public bucket. Scanner lỗi: dừng processing/publish, catalog/game đã duyệt vẫn hoạt động. Email lỗi: retry/backlog, không bỏ verification.

## 9. Production checklist

Domain/TLS và Access role/MFA xác minh; không public DB/quarantine; chính sách nội dung và support có owner; quota/rate-limit/alert hoạt động; scan+review+revoke pass trên staging; thực hiện restore/rollback drill; budget review; no unresolved blocker; tag/image digest ghi nhận; chủ dự án yêu cầu triển khai rõ. Sau launch theo dõi24h, nghiệm thu7 ngày; chưa đạt thì giữ beta giới hạn creator.
