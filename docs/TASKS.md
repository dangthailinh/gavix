# GAVIX — Backlog dự án và nhóm 3 người

Trạng thái kế hoạch: **ĐÃ DUYỆT BASELINE ngày 12/11/2026**. Đã triển khai slice UI/tài khoản theo yêu cầu mới; xem bảng AU bên dưới. 90 task T001–T090 giữ trạng thái TODO theo gate MVP đầy đủ (không tự đánh dấu DONE khi mới thực hiện một phần). D1 = Developer 1 (frontend/UX/i18n/integration); D2 = Developer 2 (backend/DB/storage/security); D3 = QA/CI/infra theo [HANDOFF_TEAM_3.md](HANDOFF_TEAM_3.md). Một task chỉ có một owner chính; thành viên khác review.

Ownership T001–T090 bên dưới là baseline hai developer để trace kế hoạch cũ; D3 tiếp nhận CI/infra/QA theo task TEAM02/TEAM06 trong handoff, không tự đánh dấu các gate production DONE chỉ vì CI đã có. AU06 đã hoàn thành phần PostgreSQL integration/migration; restart/backup/restore staging còn TEAM02.

## Y8 Vietnamese redirect (16/11/2026)

| ID | Owner | Dependency | Deliverable / acceptance | Trạng thái |
|---|---|---|---|---|
| Y8-CSP01 | D1 | Y8 publisher demo trên main | Cho phép URL embed `vi.y8.com` của đúng game đã duyệt trên cả route vi/en; giữ nguyên sandbox và chặn route ngoài danh mục; kiểm chứng browser desktop/mobile và CI/release | VERIFIED local: 46 frontend tests, lint, typecheck, production build, contract check và browser desktop/mobile pass cho CSP; CI/release theo dõi trong PR. Xem [change log](CHANGES_Y8_CSP_2026-11-16.md). |

## Slice Profile API (14/11/2026)

Owner API D2, UI D1, branch `codex/profile-api`; D1/D2 review contract, D3 review schema/proxy. Yêu cầu tiếp theo đã mở rộng sang UI profile; chưa tự đánh dấu toàn bộ gate MVP/production hoàn thành. Chi tiết [PROFILE_API.md](PROFILE_API.md), [UI](PROFILE_UI.md), bằng chứng [change log API](CHANGES_PROFILE_2026-11-14.md).

| ID | Owner | Dependency | Deliverable / acceptance | Trạng thái |
|---|---|---|---|---|
| PROFILE01 | D2 | Account baseline | Public/private projection, privacy, media/showcase; ETag/ownership/no leak | IMPLEMENTED + VERIFIED local; pending peer review |
| PROFILE02 | D2 | PROFILE01 | Bạn bè/request/block; idempotency, race và follow cũ đúng quyền | IMPLEMENTED + VERIFIED local; pending peer review |
| PROFILE03 | D2 | PROFILE01/02 | Bình luận/report/moderation/audit, notifications; hidden không tự xuất hiện lại | IMPLEMENTED + VERIFIED local; pending peer review |
| PROFILE04 | D2 | PROFILE01–03 | OpenAPI/types, hai history Flyway, HTTP Nginx/session/upload và regression | VERIFIED local: backend 181, frontend 29, Swagger 6 pass; pending D1/D2/D3 review |
| PROFILE05 | D2 | Chủ dự án đổi phạm vi: chỉ theo dõi HTML5 trên web, tạm hoãn PC | Thành tích/XP/huy hiệu/giờ chơi HTML5, privacy, Studio catalog; server events chỉ gắn phiên WEB; UI D1 | IMPLEMENTED; kiểm thử giới hạn web 23/23 pass, browser progression QA pending blocked frontend launch. Xem CHANGES_PROGRESSION_WEB_ONLY_2026-11-15.md |
| PROFILE06 | D1 | PROFILE01–04 | Public profile/settings/social/notifications/moderation UI; vi/en, desktop/mobile, API thật | IMPLEMENTED + VERIFIED local: 10/10 browser flows; pending D1/D2 review |
| PROFILE07 | D1 | PROFILE06 | Bố cục profile Steam + editor Epic theo ảnh tham chiếu; responsive, preview, giữ draft khi chuyển mục | IMPLEMENTED + VERIFIED local: FE checks, visual QA và 10/10 browser API flows pass; pending D1/D2 review. Xem CHANGES_PROFILE_LAYOUT_2026-11-15.md |

## Slice Drive được yêu cầu sau baseline

API-only Studio draft và nhiều thể loại ngày 13/11/2026: STUDIO_API01/STUDIO_API02 (D2), acceptance và bằng chứng ở [change log](CHANGES_STUDIO_API_2026-11-13.md), cách dùng ở [STUDIO_DRAFT_API.md](STUDIO_DRAFT_API.md). UI được tách khỏi scope theo yêu cầu; không đánh dấu các task baseline P2 là DONE từ slice này.

STUDIO_UI01 (D1): chủ dự án sau đó yêu cầu nối UI; đã nối draft CRUD, chọn nhiều thể loại và upload target, kiểm chứng local, chờ peer review/nghiệm thu live. Xem [bằng chứng UI](CHANGES_STUDIO_UI_2026-11-13.md). Không tự đánh dấu hoàn tất deployment hoặc live Drive.

Task DRIVE01–DRIVE05, owner/dependency/AC/status hiện hành ở [CHANGES_DRIVE_2026-11-12.md](CHANGES_DRIVE_2026-11-12.md). Drive desktop downloads được ưu tiên trước R2; không đánh dấu hoàn thành các gate HTML5/quarantine/CDN của baseline bằng kết quả Drive.

## Slice được yêu cầu thêm — UI và tài khoản trước

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| AU01 | D1 | Yêu cầu UI/logo đã xác nhận | Storefront, login, account, vi/en responsive | Dùng logo thật; empty states; desktop/mobile không tràn ngang | DONE local |
| AU02 | D2 | AU01 contract | OAuth + identity + session JDBC + profile API | Stable subject; ngoại lệ GitHub cùng email theo AU09; CSRF/ownership/version/logout có test | DONE local; live-provider gate còn AU05 |
| AU03 | D1 | AU01 | Studio 3 bước, ZIP validation, cover, preview, export JSON | Không gửi/chạy ZIP; không giả phát hành; export đọc được | DONE local |
| AU04 | D2 | AU02 | Docs setup, OpenAPI account slice, Flyway schema | Secrets qua env; callback cố định; hướng dẫn chạy và giới hạn rõ | DONE local |
| AU05 | D2 | Chủ dự án tạo provider apps | Google/GitHub login E2E staging | Mỗi provider: approve/cancel/expired-state/replay/logout/session fixation, verified claims | BLOCKED — chưa có OAuth credentials; owner chủ dự án cấp cấu hình, review khi có |
| AU06 | D2 | AU02, PostgreSQL staging | DB integration + migration/restart trên PostgreSQL | Session round-trip, parallel provisioning, unique conflict, backup/restore | TODO |
| AU07 | D1 | AU05, AU06 | Account integration nghiệm thu live | Sửa profile, locale, conflict/retry, đổi thiết bị; không mock | TODO |
| AU08 | D2 | Gate P0/P3 gốc | Direct upload/quarantine/scan/publish/delivery | Theo SECURITY và ROADMAP; chưa mở nút chơi trước gate | TODO |
| AU09 | D2 | Yêu cầu chủ dự án 13/11/2026, AU02 | GitHub tự liên kết email đã xác minh; backend/tests/docs | Giữ user/data; primary+verified, local verified+ACTIVE; ownership và concurrent callbacks an toàn | IN_REVIEW — full backend verify 101 tests pass; kết quả CI/CD gắn với PR/main |
| AU10 | D2 | AU09, yêu cầu sửa Google 13/11/2026 | Google tự liên kết Gmail/Workspace đã xác minh; regression cả hai provider | Hai chiều login/logout; giữ dữ liệu, kiểm ID token/ownership/concurrency, không sửa FE | IN_REVIEW — full verify 126 tests pass; CI theo PR/main |

## Cách sử dụng

Dependency là điều kiện để task được nghiệm thu DONE; D1 có thể bắt đầu UI bằng mock sau contract T002/T003 trong khi endpoint phụ thuộc đang được D2 xây. Deliverable phải chuyển sang API thật trước DONE. Không đổi mock để che sai contract.

Effort là ngày công tập trung/owner, không phải ngày lịch. Task 0,5–1,5 ngày là estimate bao gồm coding+focused test, chưa tính lịch chờ review/provider. Mỗi task giữ khoảng 2–5 file nghiệp vụ; nếu vượt một phiên tập trung hoặc scope thực lớn hơn, owner tách subtask A/B kèm cùng định dạng trước khi bắt đầu. CI/generated fixtures không bị ép vào giới hạn file một cách máy móc.

Trạng thái hợp lệ: TODO → IN_PROGRESS → IN_REVIEW → DONE; BLOCKED có lý do/owner/ngày rà soát. Chủ sản phẩm duyệt kế hoạch trước mọi spike có code. Task deploy production T088 cần yêu cầu triển khai rõ riêng; không suy quyền này từ việc duyệt kế hoạch.

Mỗi dòng có owner, dependency, deliverable/phạm vi file, acceptance criteria, verification và trạng thái. Các path dưới đây là **dự kiến**, chưa tồn tại. Checkpoint sau mỗi 2–3 task liên quan dùng TESTING/Definition of Done; cuối phase có gate trong ROADMAP.

## P0 — Chốt phạm vi, contract và rủi ro

| ID | Task | Owner | Dependency | Ngày | Deliverable / phạm vi | Acceptance criteria | Verification | Trạng thái |
|---|---|---|---|---:|---|---|---|---|
| T001 | Chốt product flows và phạm vi | D1 | — | 1 | PRODUCT/UX; flow discover→play và upload→publish | A01–A09 có quyết định/owner; không thêm AI editor/payment | Review chủ sản phẩm, trace US01–US12 | TODO |
| T002 | Thiết kế OpenAPI và state DTO | D2 | T001 | 1.5 | packages/api-contract/openapi.yaml; error/security schemas | Mỗi endpoint API.md có request/response/role/error; state enum thống nhất | OpenAPI lint, D1 review | TODO |
| T003 | Contract fixtures và wireframes trạng thái | D1 | T002 | 1 | tests/contracts fixtures; wireframe 4 màn hình chính | Có success/empty/error/permission/stale state; cả vi/en | Validate fixture theo schema, walkthrough với D2 | TODO |
| T004 | Spike R2 direct upload | D2 | T002 | 1 | Báo cáo staging signed PUT/CORS/HEAD/quota limitation | Create-only replay bị 412; wrong header/oversize/expired rõ kết quả | Browser thật + S3 SDK test trên bucket staging | TODO |
| T005 | Spike gateway/control/hostname | D2 | T002 | 1.5 | Báo cáo route/TLS/Cache API/control CAS | Gate chạy trước cache; control freshness≤30s; private R2 không bypass | Warm-cache revoke, stale write, direct URL | TODO |
| T006 | Spike scanner và extractor bounded | D2 | T002 | 1 | Báo cáo engine RAM/timeout/definition limits | Corpus xấu bị reject; engine error không thành CLEAN | Sandbox trên máy test, không chạy uploaded code | TODO |
| T007 | Spike browser compatibility và preview | D1 | T003, T005 | 1 | Browser matrix HTML5/modules/WASM/root-path/preview | Game mẫu chạy đúng policy; preview token hết hạn; không third-party cookie dependency | Chromium/Firefox/WebKit, network/header inspection | TODO |
| T008 | Chốt ADR/toolchain/schema baseline | D2 | T001, T004, T005, T006, T007 | 0.5 | DECISIONS cập nhật; version matrix; schema mapping | Không còn unknown có thể đảo kiến trúc mà chưa có quyết định; owner ký risk | D1 peer review và chủ sản phẩm duyệt scope | TODO |

## P1 — Nền tảng và danh tính

| ID | Task | Owner | Dependency | Ngày | Deliverable / phạm vi | Acceptance criteria | Verification | Trạng thái |
|---|---|---|---|---:|---|---|---|---|
| T009 | Scaffold Next.js monorepo | D1 | T008 | 1 | apps/web, root pnpm config do phối hợp với D2 | Clean install/build; TypeScript strict; không secret trong bundle | pnpm frozen install/typecheck/build | TODO |
| T010 | Scaffold Spring module boundaries | D2 | T008 | 1 | apps/backend Maven wrapper/profiles/modules | API/worker profiles tách; module không gọi repository xuyên ranh giới | Maven verify + architecture test | TODO |
| T011 | UI tokens và component nền | D1 | T009, T003 | 1 | UI button/form/card/dialog/layout | Keyboard/focus/contrast đạt; responsive 360/1440 px | Component interaction + browser kiểm tra | TODO |
| T012 | Generate client và mock adapter | D1 | T009, T002, T003 | 0.5 | packages/api-client, MSW setup | Không DTO tự viết lệch schema; Problem Details dịch được | contracts: check + client unit | TODO |
| T013 | Identity schema và jobs nền | D2 | T010 | 1.5 | Flyway users/roles/tokens/session/jobs; job runner tối thiểu | Fresh DB migrate được; enqueue atomic và unique dedupe; chưa có payload bí mật | Testcontainers migration/duplicate-job | TODO |
| T014 | Register/login và password policy | D2 | T013, T002 | 1.5 | identity application/controller/security | Registration generic; hash đúng; login không tự grant role; rate limit | Integration valid/invalid/enumeration | TODO |
| T015 | Session, CSRF và owner context | D2 | T014 | 1 | Spring Security config/session adapter | Rotate login; logout/revoke có hiệu lực; unsafe request thiếu CSRF bị chặn | CSRF/session fixation/role test | TODO |
| T016 | Email verification và password recovery | D2 | T015 | 1.5 | Auth token workflow/email job templates | Token một lần/expiry; reset revoke sessions; retry email không log token | Integration + mail sink tests | TODO |
| T017 | Auth screens và form states | D1 | T011, T012, T014, T015, T016 | 1.5 | features/auth pages/forms | Register/login/verify/reset đầy đủ lỗi; password manager/paste; không lưu token ở browser storage | Playwright auth journey vi/en | TODO |
| T018 | Locale routing và messages | D1 | T009, T011 | 0.5 | app/[locale], messages, Intl helpers | Đổi locale giữ context; không thiếu key; plural/date đúng | Locale/key checks + browser | TODO |
| T019 | Local Compose và secret template | D2 | T010, T013 | 0.5 | infra/compose/dev, .env.example | Người khác chạy local không cần secret production; DB/scanner không public | Clean machine/checklist dry run | TODO |
| T020 | CI gates và ownership | D2 | T009, T010, T012, T019 | 1 | CI config, CODEOWNERS, root AGENTS | PR lint/type/unit/contract/migration/secret checks; deploy không tự chạy | Test PR có lỗi mẫu bị chặn | TODO |
| T021 | Tích hợp identity end-to-end | D1 | T017, T018, T020 | 0.5 | tests/e2e/auth + evidence | Session reload đúng; reset cũ vô hiệu; UX lỗi backend thật | Playwright against real API | TODO |
| T022 | Bảo vệ admin bằng MFA perimeter | D2 | T015, T019 | 1 | Access policy/JWT validation/bootstrap runbook | Cả hai locale routes/API admin được bảo vệ; role + Access identity khớp | Direct-origin/JWT không hợp lệ/role đã thu hồi tests | TODO |

## P2 — Catalog và Creator Studio draft

| ID | Task | Owner | Dependency | Ngày | Deliverable / phạm vi | Acceptance criteria | Verification | Trạng thái |
|---|---|---|---|---:|---|---|---|---|
| T023 | Game draft schema và CRUD | D2 | T015, T013 | 1 | Schema catalog/version/release FK nền; draft service/API | Owner guard; slug unique; If-Match; quota game count | DB/API concurrency + IDOR | TODO |
| T024 | Public catalog projection và detail | D2 | T023 | 1 | Public query DTO/projection; seed approved fixture | Chỉ current published snapshot; locale fallback; không có N+1 | SQL count/contract tests, kiểm tra trạng thái private | TODO |
| T025 | Search/filter/cursor/index | D2 | T024 | 1 | catalog_search migration/query | q/tag/sort/cursor đúng; không lộ private; plan dùng index phù hợp | EXPLAIN trên 10.000 game + cursor tests | TODO |
| T026 | Direct upload ảnh và asset states | D2 | T004, T013, T023 | 1 | media asset/upload API, quota reservation | Chỉ owner upload; 5 MiB cap; READY chưa có trước xử lý | R2 integration/ownership/size tests | TODO |
| T027 | Chuẩn hóa ảnh trong sandbox | D2 | T026, T006 | 1.5 | image processor/derivatives/media jobs | Raster decode/re-encode; pixel cap; metadata strip; file lỗi fail closed | Image corpus + output MIME/dimensions | TODO |
| T028 | Game draft editor vi/en | D1 | T011, T012, T018, T023 | 1.5 | features/studio editor | Save/reload; required locale; lỗi 412 do dữ liệu cũ không ghi đè im lặng | Component + API thật E2E | TODO |
| T029 | Cover/screenshots upload UI | D1 | T026, T027, T028 | 1 | Media picker/progress/poll | Tối đa 1 cover/6 screenshots; chưa READY không submit; retry không nhân upload | Browser upload/network checks | TODO |
| T030 | Discover/search/filter UI | D1 | T024, T025, T011, T018 | 1.5 | Catalog grid/search URL state | Loading/empty/error, cursor navigation, mobile filter | Playwright query/back/locale | TODO |
| T031 | Game detail page và SEO | D1 | T024, T029, T030 | 1 | Game page/gallery/metadata | Chỉ snapshot public; canonical/hreflang; không cache thông tin private | SSR HTML + responsive + schema checks | TODO |
| T032 | Public profile và settings API | D2 | T015, T023 | 0.5 | identity public/private DTO endpoints | Không lộ email; profile PATCH có ETag; games chỉ published | Contract/security tests | TODO |
| T033 | Profile và settings UI | D1 | T032, T018, T031 | 0.5 | Creator/profile/settings screens | View/update đúng quyền; locale preference giữ sau login | Browser integration | TODO |
| T034 | Accessibility catalog/studio | D1 | T028, T029, T030, T031 | 0.5 | Focus/error semantics/layout fixes | Keyboard hoàn tất form/search; zoom 200%; không có lỗi a11y nghiêm trọng được phát hiện | axe + manual keyboard | TODO |
| T035 | Demo catalog→draft tích hợp | D1 | T033, T034, T027 | 0.5 | P2 E2E evidence/bugfix scope | Creator A sửa được draft; guest không thấy; creator B không sửa | Full journey cả hai locale | TODO |
| T036 | Audit quyền và ảnh user content | D2 | T023, T025, T027, T032 | 0.5 | P2 security findings + fixes | IDOR/Markdown/image attacks bị chặn; không mở CORS rộng | API negative suite + header inspect | TODO |

## P3 — HTML5 ingestion, preview và player

| ID | Task | Owner | Dependency | Ngày | Deliverable / phạm vi | Acceptance criteria | Verification | Trạng thái |
|---|---|---|---|---:|---|---|---|---|
| T037 | Version và ZIP upload grant | D2 | T023, T026, T004 | 1 | publishing/ingestion DTO+API | Version label unique; target thuộc owner; presign chỉ key/method/headers cho phép | Contract/R2 replay tests | TODO |
| T038 | Completion và quota transaction | D2 | T037, T013 | 1.5 | Upload finalize/reserve/settle logic | HEAD xác minh; complete retry một job; race không vượt quota logic | Parallel API/DB test + sai kích thước | TODO |
| T039 | ZIP extractor bounded | D2 | T006, T038 | 1.5 | sandbox extractor/path validation | Toàn bộ path/size/count/ratio policy; không execute/network | Bounded hostile corpus | TODO |
| T040 | Antivirus fail-closed adapter | D2 | T039 | 1 | Scan adapter/definitions freshness/verdict | Scanner lỗi/stale/limit không thành CLEAN; result gắn source hash | EICAR+error/timeout simulation | TODO |
| T041 | Artifact manifest và private promotion | D2 | T040 | 1 | Artifact uploader/hash manifest/READY commit | Manifest đúng bytes; không đánh dấu READY khi output chưa đủ; source không ghi đè | Hash verification + crash giữa upload | TODO |
| T042 | Lease recovery và cleanup | D2 | T038, T041 | 1.5 | jobs fencing/retry/janitor/quota reconciliation | Dừng worker đột ngột recover; upload đến muộn/orphan không public; không hoàn quota hai lần | Failure injection + GC dry run | TODO |
| T043 | Release snapshot model | D2 | T041, T027, T023 | 1 | game_releases/release_media API | Snapshot immutable từ khi tạo; version/ảnh thuộc owner READY; composite FK | DB+domain invariant tests | TODO |
| T044 | Game delivery gateway | D2 | T005, T041, T024 | 1.5 | Gateway routing/cache/headers và API PlayDescriptor | Chỉ private artifact đã enable; gate trước cache/304/range; header mọi HTML | Staging gateway/browser/cache tests | TODO |
| T045 | Preview grant hostname | D2 | T043, T044, T007 | 1 | Preview issuer/control lookup/expiry | Owner/MOD only; không phụ thuộc cookie bên thứ ba; Token trong URL không xuất hiện trong log; hết hạn deny | Root-path fixture + expiry/replay tests | TODO |
| T046 | ZIP upload UI | D1 | T037, T038, T012 | 1.5 | Upload form/tiến độ byte upload/retry/cancel | Lỗi mạng xác minh status trước retry; không hứa resume; quota rõ | Browser controlled disconnect + API | TODO |
| T047 | Versions và processing timeline | D1 | T041, T042, T046 | 1 | Version list/status polling | Reload tiếp tục hiển thị status; terminal dừng polling; lỗi format/malware tách khỏi lỗi hạ tầng | MSW kiểm tra state + pipeline thật | TODO |
| T048 | Player shell và isolation integration | D1 | T044, T007, T031 | 1.5 | Player viewport/stop/fullscreen/loading | Exact iframe policy; không truyền credential; hủy iframe khi Stop | Cross-origin runtime/browser matrix | TODO |
| T049 | Creator preview flow | D1 | T045, T047, T048 | 0.5 | Studio preview UI | Chỉ preview khi READY; expired giải thích; không public link ở catalog | E2E preview rồi expiry | TODO |
| T050 | Security corpus ingestion/gateway | D2 | T039, T040, T042, T044, T045 | 1 | Regression suite + report | Corpus xấu bị chặn; raw R2 bypass fail; SW/parent access fail | Testcontainers + R2 thật + browser | TODO |
| T051 | Demo upload→scan→preview | D1 | T049, T050 | 1 | P3 luồng đầy đủ evidence | 3 creator file kiểm thử hợp lệ chạy; file bị từ chối không preview; vi/en đúng | E2E backend thật và network evidence | TODO |
| T052 | Đo tài nguyên scan và backpressure | D2 | T042, T050 | 0.5 | Resource budget/threshold config | Scan không OOM API; dọn temp disk; giới hạn queue và 429/503 rõ | Load job bounded + kill/retry | TODO |

## P4 — Phát hành, kiểm duyệt và cộng đồng

| ID | Task | Owner | Dependency | Ngày | Deliverable / phạm vi | Acceptance criteria | Verification | Trạng thái |
|---|---|---|---|---:|---|---|---|---|
| T053 | Submit/approve/reject và audit | D2 | T043, T022 | 1 | Moderation application/API/decisions | Snapshot đúng hash; cấm tự duyệt; không bypass scan; reason bắt buộc | Role/state/hash negative tests | TODO |
| T054 | Publish coordinator/current release | D2 | T053, T044, T042 | 1.5 | Publish job/control CAS/pointer switch | Idempotent; source hash cố định; giữ bản cũ tới khi bản mới sẵn sàng; job cũ không overwrite | Concurrency/crash at each boundary | TODO |
| T055 | Withdraw/suspend/revoke | D2 | T054 | 1 | Revoke priority path/tombstone/operations | DB chặn ngay; 202 tới khi control được xác nhận; gate≤60s sau khi xác nhận | Cache đã làm nóng/304/range/nhiều POP test | TODO |
| T056 | Moderation queue UI | D1 | T053, T045, T022 | 1.5 | Review screen/decision/reason/history | Preview đúng snapshot; không tự duyệt; 403/412 hiển thị rõ | E2E moderator/creator separation | TODO |
| T057 | Release publish/withdraw UX | D1 | T054, T055, T047 | 1 | Release list/actions/operation poll | Approved mới publish; pending không báo DONE giả; live/draft tách | E2E publish retry và withdrawal | TODO |
| T058 | Review/rating domain API | D2 | T024, T015 | 1 | reviews/game_stats migration+API | Một review/user/game; 1–5; không tự review; edit/delete cập nhật aggregate | Concurrent upsert + stats reconcile | TODO |
| T059 | Review UI | D1 | T058, T031 | 0.5 | Rating/form/list states | Yêu cầu tài khoản verified; rating và số đánh giá rõ; lỗi/trạng thái trống; không tuyên bố đã xác minh chơi | Component+API E2E | TODO |
| T060 | Comment API | D2 | T024, T015 | 1 | comment CRUD/status/rate limit | Plaintext; chỉ owner sửa; hidden không public; giới hạn body | IDOR/XSS/rate tests | TODO |
| T061 | Comment UI | D1 | T060, T031 | 0.5 | Comment form/edit/delete/list | Không render HTML; pagination; ETag cũ xử lý; keyboard | Browser/API tests | TODO |
| T062 | Library API | D2 | T024, T015 | 0.5 | library entries/query | PUT/DELETE idempotent; private; suspended tombstone đúng | Ownership/duplicate/unavailable tests | TODO |
| T063 | Library UI | D1 | T062, T031 | 1 | Library page/nút lưu | State reload đúng; unavailable không có nút Play; hướng dẫn khi thư viện trống | E2E save/remove/withdrawn | TODO |
| T064 | Follow creator API | D2 | T032, T015 | 0.5 | follows/query/count | Cấm tự follow; unique; private following list | API duplicate/auth tests | TODO |
| T065 | Follow UI | D1 | T064, T033 | 0.5 | Nút theo dõi/following page | Follow/unfollow idempotent UX; không hứa tính năng thông báo | Browser integration | TODO |
| T066 | Report queue và actions | D2 | T053, T055, T058, T060 | 1 | reports/decision endpoint | Target có FK thật; rate/dedupe; không lộ người báo cáo; hide/suspend có audit | Nhiều loại target/auth/action tests | TODO |
| T067 | Report form và moderator handling | D1 | T066, T056 | 0.5 | Dialog báo cáo/queue/resolution | Lý do bắt buộc; report ID; permission/errors; không lộ reporter | End-to-end report→resolve | TODO |
| T068 | Featured curation API | D2 | T024, T022 | 0.5 | Featured slots schema/admin API | Tối đa 12; chỉ game đã phát hành; reorder atomic; tự loại nội dung bị ẩn | Contract/permission/order tests | TODO |
| T069 | Featured discovery integration | D1 | T068, T030 | 0.5 | Featured row/admin control tối thiểu | Curated order; không có game chưa duyệt; empty fallback | Browser+API | TODO |
| T070 | Reconcile publish và race audit | D2 | T054, T055, T066 | 1 | Consistency/recovery regression | Crash/revoke/publish không hồi sinh release; control generation monotonic | Failure matrix + audit trail | TODO |
| T071 | Nghiệm thu full community journey | D1 | T057, T059, T061, T063, T065, T067, T069, T070 | 1 | P4 E2E report | Khách chơi→login→library→review→follow→report; cả hai locale | Playwright real services + moderator walkthrough | TODO |

## P5 — Hardening, beta và production

| ID | Task | Owner | Dependency | Ngày | Deliverable / phạm vi | Acceptance criteria | Verification | Trạng thái |
|---|---|---|---|---:|---|---|---|---|
| T072 | Provision production/staging theo budget | D2 | T020, T022, T052 | 1 | Infra configuration/secrets/DNS/TLS | Environments isolated; DB private; resource limits; DNS cho email; báo giá trong budget | Infrastructure checks, chưa mở public trước gate | TODO |
| T073 | Backup metadata và artifacts | D2 | T072, T070 | 1.5 | Encrypted backup/inventory/retention | Backup ngoài host, key tách biệt; artifact current và rollback có hash; revocation ledger độc lập | Xác minh backup và object bị thiếu simulation | TODO |
| T074 | Metrics, alert và budgets | D2 | T072, T055 | 1 | Dashboard/redaction trong log/alerts | Queue/control/latency/cost/backup alerts có owner; không ghi token vào log | Trigger synthetic alerts và kiểm tra log | TODO |
| T075 | Load/soak và query tuning | D2 | T071, T072, T074 | 1 | Capacity report/index/tuning có số đo | Đạt workload TESTING; không OOM/disk leak; cache cold/warm tách | k6 + query plan PostgreSQL + soak 2 giờ | TODO |
| T076 | Web performance và SEO audit | D1 | T071, T075 | 1 | Web budget fixes/report | LCP/CLS target lab; images/bundle bounded; canonical/hreflang đúng | Browser profiler + SSR/crawl smoke | TODO |
| T077 | Accessibility và i18n completion | D1 | T071, T018 | 1 | vi/en/error coverage/a11y fixes | Không thiếu message key; keyboard/zoom/mobile; không dùng màu làm thông tin duy nhất | Automated+manual accessibility | TODO |
| T078 | Security review toàn hệ thống | D2 | T050, T070, T072, T074 | 1.5 | Threat-model review/finding remediation | Không còn High/Critical reachable chưa xử lý; role/CSRF/upload/gateway pass | Security suite + peer review D1 | TODO |
| T079 | Kiểm thử browser và thiết bị thật | D1 | T076, T077, T078 | 1 | Matrix Chrome/Firefox/Safari/Android/iOS | Điều khiển/game fixture/preview/fullscreen/stop theo contract; limitations ghi rõ | Ít nhất 1 thiết bị Android và 1 thiết bị iOS thật | TODO |
| T080 | Policy/support và màn hình cần thiết | D1 | T001, T077 | 0.5 | Terms/Privacy/content policy/support/age text | Chủ sản phẩm ký policy/market; UI có link và consent theo policy đã duyệt | Product review và walkthrough | TODO |
| T081 | Quy trình xóa/ẩn danh và retention | D2 | T073, T080 | 1 | Operator runbook/utility có quyền và tests | Yêu cầu được xác minh; PII/session gỡ; không làm hỏng FK hoặc hồi sinh game đã chặn | Test account deletion trên staging + audit | TODO |
| T082 | Closed beta với creator độc lập | D1 | T079, T080, T081, T051 | 1 | Beta guide/feedback/issues; moderator training | 10 creator/20 game hoặc chủ sản phẩm điều chỉnh cỡ mẫu; các luồng cốt lõi pass | Beta report ít nhất 2 tuần lịch | TODO |
| T083 | Restore rehearsal | D2 | T073, T081 | 1 | Restore evidence trên host trống | RPO≤24h/RTO≤4h mục tiêu; hash artifact khớp; release revoked không được enable | Thực hiện restore+smoke; ghi thời gian thực tế | TODO |
| T084 | Runbook/on-call và bàn giao vận hành | D2 | T074, T078, T083 | 0.5 | Runbooks/owner rota/emergency access | Có người trực chính/dự phòng; quy trình sự cố R2/scan/DB/game; rotate secret | diễn tập sự cố với D1 | TODO |
| T085 | Deployment và rollback drill | D2 | T072, T083, T084 | 1 | Release pipeline/protected environment/rollback theo digest | Migration tương thích ngược; rollback app/gateway; smoke đạt trên staging | Deploy/rollback rehearsal có quyền | TODO |
| T086 | UAT và regression cuối | D1 | T082, T085, T079 | 0.5 | UAT sign-off/known issues | US01–US12 có evidence; không có bug P0/P1; moderator sẵn sàng | Bộ acceptance suite + chủ sản phẩm review | TODO |
| T087 | Quyết định readiness/go-live | D2 | T075, T078, T080, T083, T084, T086 | 0.5 | Readiness packet/cost forecast/release SHA | Tất cả gate đạt hoặc hoãn launch; không lấy duyệt kế hoạch thay quyền deploy | Chủ sản phẩm review gói readiness | TODO |
| T088 | Triển khai production được yêu cầu | D2 | T087 | 0.5 | Approved release deployed + audit | Có yêu cầu triển khai rõ; backup/readiness; health tốt; rollback sẵn sàng | Deployment logs+smoke theo runbook | TODO |
| T089 | Production smoke cho người dùng | D1 | T088 | 0.5 | Browser smoke report | Guest/search/auth/upload/play/revoke chạy; vi/en; không để dữ liệu test lọt vào catalog | Browser thật + kiểm tra network | TODO |
| T090 | Theo dõi launch và chuyển vận hành | D2 | T089, T074 | 0.5 | Theo dõi 24 giờ + review sau 7 ngày/incident report | Không có regression blocker; cost/queue/SLO trong ngưỡng; owner tiếp quản | Dashboard review, bàn giao cuối | TODO |

## Theo dõi nguồn lực và thay đổi

Slice Game AI (16/11/2026): importer metadata + iframe, danh mục chung trên trang chủ/tìm kiếm/lọc và Game AI; gỡ toàn bộ route/nav admin. Đã quét 136 game; yêu cầu cập nhật công khai cả 136 không qua duyệt, chỉ cấp iframe cho URL đủ điều kiện; migration snapshot đi cùng Git và bảo toàn chỉnh sửa/hidden đã có. Theo yêu cầu chủ dự án, chuẩn bị merge main và theo dõi CI/CD. Kiểm chứng và giới hạn tại [change log](CHANGES_AI_GAMES_2026-11-16.md) và [review từng game](AI_GAME_REVIEW_2026-11-16.md); không đánh dấu các gate production chung hoàn tất.

Tổng effort và tải từng owner được kiểm tra lại trong ROADMAP từ bảng này. Không sử dụng tổng ngày công chia 2 để hứa ngày giao: D2 có đường găng storage/security/release. D1 không tự nhận sửa backend chưa có review chỉ để cân số; thời gian trống dùng fixtures, browser/security harness, tài liệu, beta và kiểm thử tích hợp trong phạm vi sở trường.

Các task T072/T085/T088 có hoạt động external hoặc deployment; chỉ thực hiện khi phiên làm việc có ủy quyền rõ phù hợp, không thực hiện trong bước tạo tài liệu. Nếu thiếu thiết bị iOS/moderator/budget/provider access, ghi BLOCKED tương ứng và không gọi gate production PASS.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.

## Studio local trước production (13/11/2026)

Cập nhật sau merge `origin/main` tại `5661bca`: 155 backend tests, 23 frontend tests, 15 Python tests, 6 Swagger tests, lint/typecheck/build/contracts và 6 browser cases đạt. Admin `V202611130004` giữ nguyên; draft local chuyển sang `V202611130005`. Dữ liệu 16 bảng được đối chiếu đầy đủ khi chuyển sang DB local riêng, DB cũ vẫn giữ. Xem [chi tiết merge](CHANGES_MERGE_MAIN_2026-11-13.md); gate production bên dưới vẫn chưa hoàn tất.

PARTIAL: OAuth runtime, ClamAV và HTML5 gateway đã chạy local; 121 backend tests và 14 frontend tests pass sau sửa OAuth redirect, Drive CORS và tự nhận diện tên HTML. Các lượt trước đã kiểm tra 3 Compose tests và real ClamAV Rubik/EICAR. Kho Drive đã cấp quyền thật, refresh/folder owner-only đã kiểm tra, Drive/scan/HTML5 enabled và doctor 9/9 đạt. Creator đăng nhập Google thật, được cấp đúng role local; bản Rubik upload qua UI đã complete/scan/HTML5 thành công, `AWAITING_REVIEW`, `html_ready=true`. Drive size/hash và assets giải nén khớp ZIP; game vẫn private, chưa có trong catalog. Direct Python Playwright xác minh Drive PUT/resume/Range và game HTML tên tùy chọn trong thư mục con trên desktop/mobile. Còn moderator độc lập, review/play/withdraw và backup/restore live; Rubik mobile vẫn bị cắt hai mép. Chưa push/deploy. Xem [hướng dẫn](STUDIO_LOCAL_ACCEPTANCE.md), [bằng chứng trước đó](CHANGES_STUDIO_LOCAL_2026-11-13.md) và [thay đổi tên HTML](CHANGES_HTML_ENTRY_2026-11-13.md).
