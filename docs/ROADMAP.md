# GAVIX — Roadmap MVP từ thiết kế đến production

> Cập nhật nhóm 3 người: xem HANDOFF_TEAM_3.md. Baseline thời lượng hai developer dưới đây giữ để trace; D3 tiếp nhận CI/infra/QA, chưa tự rút lịch khi chưa đo capacity. Account integration/CI được ghi riêng trong CHANGES_2026-11-12.md; game/go-live gates vẫn còn.

Trạng thái: baseline đã được người dùng duyệt ngày 12/11/2026. Chưa có ngày bắt đầu implementation được cam kết. **Tuần 1 bắt đầu sau khi người dùng duyệt kế hoạch** và hai developer có thể làm việc. Lịch tham chiếu 16 tuần thực hiện + tối đa 2 tuần dự phòng; các gate chất lượng quyết định có mở rộng beta/launch hay không.

## 1. Cơ sở ước tính

Backlog [TASKS.md](TASKS.md) có 90 task: D1 có 37 task/32,5 ngày công tập trung; D2 có 53 task/53,5 ngày; tổng 86 ngày. Ước tính chưa phải số đã đo, cần re-estimate sau P0 và mỗi milestone. Tính70% thời gian 5 ngày/tuần cho delivery thực tế: mỗi developer khoảng 3,5 ngày task/tuần, còn lại review/họp/support/ngữ cảnh.

Đường găng D2 cần khoảng 15,3 tuần chỉ theo effort. Vì có phụ thuộc và beta cần ít nhất 2 tuần lịch, chọn **16–18 tuần**, không hứa 86/2 ngày là xong. D1 có dư năng lực cục bộ để làm UI/mock sớm, mở rộng browser tests, kiểm UX/contract và hỗ trợ beta; không coi phần dư này tự biến thành năng lực backend/security tương đương.

Nếu team part-time, moderator không có sẵn hoặc spike đổi compatibility policy, cập nhật lịch trước khi nhận thêm scope. Không bỏ scan/isolation/backup/revoke để giữ ngày launch. Marketplace/launcher/AI generation nằm ngoài estimate này.

## 2. Phase và milestone

| Phase | Khung tuần có thể chồng lấn | Task | D1/D2 ngày | Milestone có thể demo | Exit gate |
|---|---|---|---|---|---|
| P0 | 1–2 | T001–T008 | 3 / 5,5 | Flows, contract, evidence spike | M0: scope/ADR chốt, không còn unknown kiến trúc nghiêm trọng |
| P1 | 2–5 | T009–T022 | 5 / 9 | Đăng ký/login/verify/reset, web vi/en, CI | M1: clean checkout và identity thật hoạt động |
| P2 | 5–7 | T023–T036 | 6,5 / 6,5 | Catalog bằng fixture hợp lệ, creator sửa draft/ảnh | M2: owner/privacy/i18n/SEO đạt; draft không lộ |
| P3 | 7–10 | T037–T052 | 5,5 / 12,5 | Direct ZIP upload → scan → preview trong sandbox | M3: corpus và browser isolation đạt, không game byte qua app |
| P4 | 10–13 | T053–T071 | 7 / 9 | Submit → approve → publish → play → community → revoke | M4: vòng lặp sản phẩm hoàn chỉnh, failure/race recover |
| P5 | 13–16 | T072–T090 | 5,5 / 11 | Closed beta, performance/security/restore, production readiness | M5: bằng chứng pass và yêu cầu deploy rõ trước public launch |
| Buffer | 17–18 nếu cần | Remediation theo finding | Tối đa 7 ngày hiệu dụng/người | Sửa defect, provider issue, beta feedback | Không tự thêm tính năng mới |

Khung tuần chồng nhau không có nghĩa D2 làm hai task cùng lúc. D1 có thể mock/chuẩn bị UI ở phase kế tiếp khi contract ổn định; D2 ưu tiên dependency chain. Nếu D2 dùng hết phần cuối tuần của phase trước, task backend phase sau lùi theo, dùng buffer khi cần.

M2 chỉ dùng **test fixtures** đã tạo trong staging để demo read model; không có bypass scan/moderation được mở ở production. M3 chưa public game chưa duyệt; preview có quyền/expiry. M4 mới cho full publication flow đi qua moderation.

## 3. Dependency graph

```mermaid
flowchart TD
  G0[Người dùng duyệt kế hoạch] --> P0[P0 Contract + risk spikes]
  P0 --> F1[D1 Web shell + typed mocks + i18n]
  P0 --> B1[D2 Schema + identity + jobs]
  F1 --> P2F[D1 Catalog + Studio UI]
  B1 --> P2B[D2 Catalog + media API]
  P2B --> ING[D2 ZIP scan + immutable artifact]
  P2F --> UP[D1 Upload + player UI]
  ING --> PRE[Preview + sandbox integration]
  UP --> PRE
  PRE --> PUB[Moderation + publication + revocation]
  P2B --> COM[Community API/UI theo contract]
  PUB --> E2E[Full journey + race/failure tests]
  COM --> E2E
  E2E --> READY[Beta + load + security + restore]
  READY --> APPROVAL[Chủ dự án yêu cầu deploy]
  APPROVAL --> PROD[Production + smoke + theo dõi]
```

Đường găng tiêu biểu: T002 → T004/T005/T006 → T008 → T010/T013/T015 → T023/T026 → T037/T038 → T039/T040/T041 → T043/T053/T054/T055 → T070/T078 → T083/T085/T086/T087 → T088/T089/T090. Community có thể chuẩn bị UI từ T003, nhưng backend không được chen ngang làm trễ rủi ro ingestion đã xác định.

## 4. Hai luồng công việc song song

| Giai đoạn | D1 chủ động làm | D2 chủ động làm | Điểm hợp nhất |
|---|---|---|---|
| Sau contract | Wireframe đủ states, UI tokens, typed client/MSW, vi/en | Toolchain/schema/auth/job skeleton | Auth E2E T021 |
| Catalog/draft | Grid/detail/forms/media UI với fixtures | CRUD/read projection/search/media normalization | Catalog→draft T035 |
| Ingestion | Upload progress/retry, status page, player shell, browser harness | Quota/HEAD/extraction/scan/manifests/gateway | Upload→preview T051 |
| Publishing | Moderator UI và release actions; community screens | Moderation/publish/revoke; community endpoint theo từng slice | Full journey T071 |
| Hardening | Mobile/accessibility/i18n/performance; beta onboarding | Backup/restore/alerts/load/security/deployment | UAT T086, readiness T087 |

Daily sync 15 phút; đầu tuần chốt contract/schema change, cuối tuần demo trên môi trường tích hợp. Review sau 2–3 task liên quan giúp phát hiện lệch payload/state sớm. Chủ sản phẩm có thể duyệt màn hình demo mà không tự cho phép deploy.

## 5. Acceptance và testing theo phase

### M0 — Thiết kế khả thi

Chốt nghĩa AI trong MVP, game compatibility contract, domain/preview policy, quyền creator/moderator, budget và device access. Conditional PUT/CORS, CAS/control cache và scanner giới hạn có spike evidence. Nếu sandbox không chạy corpus mục tiêu, thu hẹp corpus hoặc đổi policy qua ADR; không đợi đến cuối dự án mới phát hiện.

### M1 — Nền tảng chạy được

Clean checkout cài/build/test theo README/AGENTS; login/verify/reset thật, session/CSRF/role negative cases pass. CI có required checks, môi trường/keys tách biệt, vi/en và auth screens đủ error states. Test module boundary và migration trên PostgreSQL thật.

### M2 — Có catalog và draft riêng tư

Khách tìm/lọc/xem game fixture công khai; creator tạo/sửa draft và upload ảnh chuẩn hóa; cross-user access bị chặn. Public SSR/read model không đọc draft; pagination/index trên dataset 10k; viewport360/768/1440, keyboard vàlocale fallback pass.

### M3 — Nền tảng host được HTML5 có kiểm soát

Upload từ browser thẳng R2, state recover sau reload/retry; ZIP xấu/malware/error bị chặn; scan không làm API hếtRAM. Artifact READY immutable/hash đúng; private preview hết hạn; game không đọc platform cookie/parent hay gọi auth API. Negative tests và browser/runtime evidence bắt buộc.

### M4 — Vòng lặp sản phẩm hoàn chỉnh

Moderator duyệt snapshot cụ thể, creator publish, guest play; library/review/comment/follow/report thực hiện bằng API thật. Withdraw/suspend chặn cả link đã chia sẻ/cache; race và crash recovery không hồi sinh release. Test retry idempotency, old/new release transition và stats consistency.

### M5 — Có thể đưa lên production

Đạt workload và budgets trong TESTING; no unresolved security blocker; restore thực tế đạt target hoặc chủ sản phẩm đổi RPO/RTO bằng quyết định rõ; rollback drill thành công. Moderator/support/on-call và policies được chỉ định. Closed beta2 tuần, creator độc lập và đủ dữ liệu để đánh giá. Readiness packet gồm SHA, metrics, risk, budget, runbook và go/no-go.

Production chỉ thực hiện khi chủ dự án yêu cầu rõ; không tự deploy vì đến tuần 16. Sau deploy smoke trên production, theo dõi24h và review7 ngày, fix regressions trong phạm vi release. Nếu gate chưa đạt, tiếp tục beta có giới hạn, không gọi MVP “production-ready”.

## 6. Quản lý rủi ro lịch và phạm vi

| Rủi ro | Tác động | Hành động sớm | Owner |
|---|---|---|---|
| Browser/CSP không tương thích game mục tiêu | Đổi policy hoặc giảm loại game | T007 và corpus được creator xác nhận | D1 |
| Conditional upload/R2 semantics khác SDK | Có thể đổi immutable ingestion path | T004 trước UI upload hoàn chỉnh | D2 |
| D2 là bottleneck | Frontend chờ integration | Contract/mock sớm; D1 chuẩn bị negative/E2E cases, không thêmbackend scope | D2 điều phối |
| Thiếu người moderation/age policy | Không public beta an toàn | Xác định A05/A09 trong P0, training P4/P5 | Chủ sản phẩm, D1 theo dõi |
| Budget hoặc provider region chưa chốt | Chưa thể test môi trường thật | Budget envelope/quote trước provision | D2 |
| Scope creep thành Roblox engine/Steam marketplace | Trễ nhiều tháng | Giữ bảng non-goals PRODUCT; tạo backlog phase sau | Chủ sản phẩm |
| Không có iOS/Android thật | Compatibility chưa đủ evidence | Đặt lịch mượn/thuê thiết bị từ P0 | D1 |

## 7. Sau MVP

P6 chỉ bắt đầu sau review retention/creator feedback/cost: multipart resume, analytics có định nghĩa rõ, notification, OAuth. P7 nghiên cứu desktop builds/signing/scan per-platform/download. P8 marketplace/payment/launcher cần threat model, entitlement, pháp lý và roadmap riêng. Không tạo sẵn microservice hoặc bảng billing để giữ chỗ trong MVP.
