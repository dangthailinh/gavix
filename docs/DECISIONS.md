# GAVIX — Architecture Decision Records

## ADR-009 — Account-first OAuth và UI catalog trống

**Trạng thái:** ACCEPTED theo yêu cầu mới 12/11/2026. Thay phần hoãn OAuth của ADR-003 và password-first của baseline; giữ session server và kiến trúc modular monolith.

**Quyết định:** Google OIDC, GitHub OAuth + PKCE; identity theo provider/subject, không auto-link email. Provider thiếu credential bị tắt. Chuẩn bị config kết nối sau theo xác nhận của chủ dự án. Spring Session JDBC qua Boot starter, profile local H2; production PostgreSQL chưa được nghiệm thu. Java target 17, runtime kiểm thử JDK 21 có sẵn.

**UI:** tham khảo navigation/store bố cục Steam, dùng logo GAVIX, vi/en và empty catalog thật; không dùng game/metrics của Steam làm dữ liệu. Studio metadata/ZIP preview/export trên thiết bị, chưa upload/play. Không có fake login trong ứng dụng.

**Trade-off:** cho phép review UI và backend identity ngay khi chưa có provider apps/R2; chưa đủ để launch production. Provider linking, PostgreSQL/live-provider E2E, rate limit/audit/revoke-all và pipeline game là các gate tiếp theo, không được ẩn bằng mock.

**Bằng chứng:** [setup + contract](ACCOUNT_SETUP.md), [review](ACCOUNT_UI_REVIEW.md), tests trong apps/backend và apps/web. Các ADR-001–008 bên dưới giữ lịch sử baseline.

Ngày12/11/2026. Tất cả ADR dưới đây ở trạng thái **ACCEPTED — baseline thiết kế được người dùng duyệt ngày 12/11/2026**. Các spike và kiểm chứng runtime vẫn chưa thực hiện; P0 có thể cập nhật quyết định bằng bằng chứng mới. Quyết định được chốt cùng tài liệu liên quan; thay đổi về sau tạo ADR mới tham chiếu ADR bị thay thế, không xóa lịch sử.

## ADR-001 — Modular Monolith và monorepo

**Bối cảnh:** hai developer, nghiệp vụ nhiều quan hệ, cần giao nhanh và dễ vận hành.

**Đề xuất:** một Spring Boot codebase/DB, module theo feature, hai runtime API/control và ingestion; Next.js cùng monorepo. Scanner có boundary tiến trình/host, gateway Worker là adapter delivery.

**Phương án khác:** microservices cần distributed transactions/deploy/observability; serverless toàn bộ backend lệch stack ưu tiên và tăng tích hợp. Monolith một process làm cả scan gây tranh CPU/RAM và blast radius lớn.

**Đánh đổi:** schema/migration vẫn phải điều phối; không có scale từng nghiệp vụ tùy ý. Chấp nhận vì tải ban đầu nhỏ; module API và job contract cho phép tách ingestion về sau.

**Xác minh:** ArchUnit/module tests không có repository xuyên module; scan bị kill không làm API dừng. Owner D2, P1/P3.

## ADR-002 — PostgreSQL trước Redis/broker/search engine

**Bối cảnh:** đã cần DB relational; queue ban đầu ít producer/consumer; đội nhỏ không nên vận hành nhiều hệ thống stateful.

**Đề xuất:** PostgreSQL cho data, Spring Session JDBC và durable jobs dùng lease/fencing; search unaccent/trigram; chưa Redis/Elasticsearch/Kafka.

**Phương án khác:** Redis từ ngày đầu giảm session latency nhưng tăng backup/availability/config; broker riêng chưa có dữ liệu chứng minh lợi ích.

**Đánh đổi:** job/session tăng write DB, cần index/cleanup và metric. Khi nhiều replica hoặc tải queue/session vượt SLO phải revisit, không khẳng định PostgreSQL luôn đủ.

**Xác minh:** job crash/retry không duplicate side effect; session cleanup; EXPLAIN/load test catalog. Owner D2, P1/P5.

## ADR-003 — Same-origin API và server-side session

**Bối cảnh:** ứng dụng web trước, chưa có launcher/mobile API consumer riêng.

**Đề xuất:** platform web/API cùng origin qua reverse proxy, session cookie host-only Secure/HttpOnly/SameSite, CSRF cho mọi unsafe method, PostgreSQL session. Admin có Access MFA perimeter + role backend.

**Phương án khác:** JWT browser/localStorage làm thu hồi token, refresh rotation và XSS phức tạp; BFF riêng trong Next nhân đôi auth/domain logic. OAuth chỉ khi nhu cầu rõ.

**Đánh đổi:** CSRF/session store cần kiểm thử; SSR forward cookie có allowlist và cache private. API mở cho desktop sau này có thể thêm credential flow riêng qua ADR mới, không ép JWT ngay bây giờ.

**Xác minh:** reset/suspend/role change revoke session; cross-origin game không gọi authenticated API; direct origin không bypass admin MFA. Owner D2, P1/P5.

**Bổ sung cho ADR-003 ngày 12/11/2026:** chủ dự án yêu cầu đăng nhập Google và GitHub khi triển khai Authentication API. Backend dùng Spring Security OAuth2/OIDC code flow + state/PKCE, ánh xạ provider subject sang local USER và vẫn phát session JDBC. Email provider phải verified; không tự gộp với tài khoản cùng email. Liên kết phải được khởi tạo bằng POST + CSRF từ tài khoản đã xác minh, vừa đăng nhập. Không lưu provider access/refresh/ID tokens lâu dài. Chi tiết API/config hiện tại nằm trong [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), bằng chứng kiểm thử trong [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md). Quyết định này mở rộng phương thức đăng nhập, không thay đổi ADR-003 về session/same-origin; ADR-009 bên dưới ghi ngoại lệ giữ identity legacy không có email. **ADR-010 thay chính sách trùng email riêng cho GitHub từ ngày 13/11/2026.**

## ADR-004 — Direct PUT có quota, quarantine và xử lý bất đồng bộ

**Bối cảnh:** ZIP lớn không được đi qua VPS; upload không tin cậy; chi phí và xử lý file phải bounded.

**Đề xuất:** single PUT≤100 MiB trong MVP, URL5 phút/session30 phút, create-only key, quota reservation, HEAD+scan, private quarantine. Orchestrator có quyền IO; extractor/scanner không mạng/secret. No server-side game execution.

**Phương án khác:** API proxy upload tốn bandwidth/RAM/timeout; multipart ngay tăng state/API/UI phức tạp; public upload bucket không chấp nhận.

**Đánh đổi:** single PUT mất kết nối phải retry; direct PUT không bảo đảm chặn byte quá cỡ trước khi vào R2. Beta creator giới hạn, lifecycle/abuse metric và manual revoke giảm rủi ro. Multipart là bước sau, không thiết kế giả như đã có resume.

**Xác minh:** R2 signed If-None-Match và CORS thật; replay/oversize/late upload; corpus extraction; quota race. Owner D2, P0/P3.

## ADR-005 — Origin riêng mỗi release và sandbox hỗ trợ HTML5 nhỏ

**Bối cảnh:** game chứa JavaScript tùy ý, phải bảo vệ platform và giữa các game; vẫn cần modules/fetch asset hoạt động.

**Đề xuất:** registrable domain tách biệt, hostname immutable mỗi release, iframe và HTTP CSP sandbox với scripts+same-origin có kiểm soát. Block workers, popup, forms, external resource fetch, top navigation. Preview hostname bearer ngắn hạn tách public.

**Phương án khác:** game cùng origin hoặc chỉ path khác là không đạt isolation; một shared game origin gây storage/service-worker cross-game; sandbox opaque origin khó tương thích fetch/modules/storage.

**Đánh đổi:** thêm domain/gateway/DNS; local storage không chuyển version; không hỗ trợ mọi Unity/WebGL build; không có hard CPU/RAM cap browser. Không hy sinh sandbox để chạy game không nằm trong compatibility contract.

**Xác minh:** Chrome/Firefox/WebKit + ít nhất 1 Android/1 iOS thực; ES module, root paths, WASM, direct navigation, parent access, SW registration, preview hết hạn. Owner D1 kiểm browser, D2 gateway, P0/P3/P5.

## ADR-006 — Artifact immutable, release snapshot và moderation thủ công

**Bối cảnh:** scan file không chứng minh nội dung phù hợp; edit sau duyệt không được biến thành publish âm thầm.

**Đề xuất:** version chứa artifact+hash, release chứa snapshot metadata+media+version; moderation approve chính xác snapshot; public đọc current release. Creator sửa draft tạo release mới; reuse version READY không cần upload lại.

**Phương án khác:** game có một mutable ZIP hoặc approve theo gameId sẽ dễ TOCTOU; auto-approve chỉ dựa antivirus không đủ.

**Đánh đổi:** phải có người kiểm duyệt; publish không tức thời; cần trạng thái rõ và retention nhiều version. Không xây workflow engine tổng quát.

**Xác minh:** metadata đổi sau submit không sửa snapshot; creator không tự duyệt; publish unscanned/unapproved bị chặn; current pointer cùng game. Owner D2, P3/P4.

## ADR-007 — Private R2 + gateway gate trước cache

**Bối cảnh:** URL asset có thể bị chia sẻ/cache; chỉ gỡ catalog không dừng phân phối. Không muốn mỗi asset gọi API/VPS.

**Đề xuất:** tất cả artifact private; control record R2 `enabled/generation/prefix/hash`, cache authorization≤30s; gateway chạy gate trước cache/304/range, fail closed sau TTL. Conditional write và generation ngăn stale job re-enable. Cache bytes ở edge riêng7 ngày; browser revalidate.

**Phương án khác:** public R2 custom domain chỉ purge sau takedown khó chặn bypass; KV registry eventual consistency không cho freshness bound đã chọn; API call mỗi asset tải VPS; Durable Objects thêm hệ thống không cần ở MVP.

**Đánh đổi:** Worker/request và R2 control read có phí, browser revalidation tăng request, cold control tăng latency. Thu hồi chỉ áp dụng request mới sau authoritative disable, không thu hồi bytes đã tải. Object store/DB consistency phải reconcile.

**Xác minh:** không bypass Worker/R2 private; control deadline không reset trên cache hit; stale write rejected; revoke nhiều POP có chứng cứ; budget model đo lại. Owner D2, P0/P4/P5.

## ADR-008 — API contract trước implementation, UI vi/en ngay từ đầu

**Bối cảnh:** hai developer cần làm song song mà không đoán payload/state; phần lớn người dùng dự kiến ở Việt Nam nhưng sản phẩm có tiếng Anh.

**Đề xuất:** OpenAPI3.1 source contract, generated TS client, MSWfixtures cùng SHA, Problem Details + code ổn định; locale route; public metadata fallback defaultLocale; PostgreSQL owns nghiệp vụ.

**Phương án khác:** hand-written interface hai phía dễ drift; code-first rồi FE chờ BE giảm song song; dịch UI cuối dự án tạo nợ và lỗi layout.

**Đánh đổi:** contract PR cần review cả hai và cập nhật fixture khi đổi. Không generically generate toàn bộ UI từ OpenAPI.

**Xác minh:** CI contract/type diff, no missing vi/en key, browser flows cả 2 locale, backward-compatible deploy. Owner D2 contract, D1 i18n/client, P0–P5.

## ADR-009 — Hợp nhất identity/runtime và bảo toàn lịch sử hai nhánh

**Trạng thái:** accepted theo yêu cầu sửa, merge/push ngày 12/11/2026. Thay các khác biệt account implementation tạm thời ở ADR-003; game pipeline vẫn theo baseline.

**Bối cảnh:** apps/backend và backend độc lập gây lệch API/DTO/Flyway. Nhóm hiện có D1 frontend, D2 backend và D3 QA/infra.

**Quyết định:** một runtime apps/backend, Java 21, Spring Boot 4.1.2, JDBC/Flyway/PostgreSQL 18.3; tái sử dụng identity + security/tests từ nhánh auth, bổ sung contract UI/profile. Một OpenAPI sinh types và CI kiểm drift. Không thêm Redis/microservices. Password APIs giữ nhưng tắt mặc định khi chưa có UI email flows.

**Migration:** giữ nguyên checksum cả hai initializer, chọn đúng location theo history (legacy-ui profile cho V1/V2), thêm một V202611120003 chung và chỉ thêm migration mới vào db/upgrade. Email legacy nullable, không fake/merge email; giữ identities và thu hồi session một lần. Không tự chạy migration production. Xem MIGRATIONS.md.

**Đánh đổi:** phải giữ profile theo lịch sử DB và test cả hai đường. Chọn cách này thay reset dữ liệu/repair history hoặc sửa SQL đã chia sẻ. API OAuth2 alias còn cho compatibility/link; client mới dùng contract chuẩn. Rate limiter một API instance, shared limiter là gate khi scale nhiều replica.

**Xác minh:** PostgreSQL migration/data preservation, auth/profile concurrency, UI contract, OAuth fixture và proxy spoof tests; container/browser/CI trước merge. Live OAuth và production restore là gate riêng.

## ADR-010 — GitHub tự liên kết theo email đã xác minh

**Trạng thái:** accepted theo yêu cầu chủ dự án ngày 13/11/2026, task AU09, owner D2. Thay ngoại lệ GitHub trong chính sách liên kết của ADR-003; chỉ thay backend.

**Quyết định:** nếu GitHub subject chưa có chủ sở hữu, email primary + verified từ GitHub khớp email của tài khoản GAVIX ACTIVE đã xác minh thì thêm GitHub identity vào tài khoản đó và đăng nhập bằng session hiện có của ứng dụng. Không tạo user thứ hai, không sửa profile/password/role/email của user. Identity đã liên kết tiếp tục được nhận diện bằng immutable subject, không chuyển chủ theo email mới. Google không tự liên kết theo email.

**Giới hạn:** không auto-link tài khoản local chưa xác minh, tài khoản bị khóa/đang xóa/ẩn danh, hoặc thêm một GitHub subject khác khi user đã có GitHub. Không tự nâng cờ xác minh cho tài khoản password đang chờ xác minh. Luồng explicit link vẫn yêu cầu session recent/verified và không cho chiếm identity của người khác. Email chỉ lấy từ backend gọi GitHub, không tin email/ID/role trong request frontend.

**Đánh đổi:** chấp nhận email chính đã được GitHub xác minh như bằng chứng bổ sung để đăng nhập tài khoản GAVIX cùng email đã xác minh. Đây là chính sách được chủ dự án yêu cầu; state/PKCE/CSRF và unique identity vẫn được giữ. Callback đồng thời khóa user, kiểm tra lại email/status/identity rồi ghi liên kết; conflict khi tạo user được đọc lại sau INSERT để tránh lỗi do hai callback của cùng identity.

**Config/migration:** không thay cấu trúc DB, endpoint, DTO hoặc biến môi trường. Rollback bằng phiên bản backend trước; các liên kết đã tạo vẫn là identity hợp lệ của tài khoản, không tự xóa chúng.

**Xác minh:** PostgreSQL integration cho Google/password account, unverified/inactive/identity ownership, concurrent callbacks; OAuth HTTP fixture kiểm code exchange, PKCE, email primary/verified, session, logout và đăng nhập lại. Fixture không thay thế nghiệm thu GitHub thật trên production.

### Bổ sung AU10 — Google tự liên kết và kiểm thử cả hai provider

Ngày 13/11/2026, chủ dự án yêu cầu sửa lỗi đăng nhập Google khi đã dùng GitHub/email cùng địa chỉ và kiểm tra cả hai provider. Thay quyết định Google không tự liên kết ở trên: Google được thêm vào tài khoản ACTIVE đã xác minh email tương ứng nếu email trong ID token đã xác thực có `email_verified=true` và thuộc Gmail hoặc Workspace (`hd`). GitHub tiếp tục dùng email primary + verified. Email/subject của Google lấy từ ID token đã xác thực, không để UserInfo thay thế email dùng để liên kết.

Google không chứng thực quyền sở hữu hiện tại của địa chỉ bên ngoài Gmail/Workspace chỉ bằng cờ `email_verified` lịch sử. Những địa chỉ đó vẫn dùng explicit link có xác thực; identity đã biết vẫn đăng nhập bằng subject. Quy tắc dựa trên [hướng dẫn chính thức Google](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token). Không tự nâng cờ verified local, đổi chủ identity, thêm hai identity cùng provider, hoặc bỏ kiểm tra tài khoản inactive.

Mở rộng kiểm thử PostgreSQL và HTTP OAuth fixture cho Google → GitHub → Google và chiều ngược lại; password/profile/role preservation; same/mixed-provider concurrency; ID token/UserInfo khác email; Gmail/Workspace/third-party email; hủy/sai state rồi thử lại. Không thay FE, OpenAPI, env hoặc migration. Rollback app giữ nguyên những identity đã liên kết hợp lệ. CI xanh không thay thế nghiệm thu login thật hoặc cam kết không có lỗi mạng/provider.
