# GAVIX — Tài liệu dự án và kế hoạch MVP

**Giao diện mới:** [Thay đổi storefront theo hướng Steam và bằng chứng kiểm tra](CHANGES_UI_2026-11-12.md).

**Bắt đầu cộng tác nhóm 3 người:** [HANDOFF_TEAM_3.md](HANDOFF_TEAM_3.md), [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md), [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), [MIGRATIONS.md](MIGRATIONS.md). Tài liệu baseline phía dưới giữ trace yêu cầu MVP; không phải mọi module đã triển khai.

**Mã nguồn đã có trên main:** [frontend Next.js](../apps/web/), [backend Spring Boot](../apps/backend/), [contract dùng chung](../packages/api-contract/). Hai thư mục gốc `frontend/` và `backend/` đã được bỏ; mở `apps/web` để xem đầy đủ giao diện. [README frontend](../apps/web/README.md) có danh sách màn hình và lệnh kiểm tra.

Ngày lập: **12/11/2026**, múi giờ Asia/Bangkok. Baseline MVP 1.1 đã duyệt. Sau baseline, chủ dự án yêu cầu triển khai UI và tài khoản Google/GitHub trước; xem [ACCOUNT_UI_PHASE.md](ACCOUNT_UI_PHASE.md), [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md) và [ACCOUNT_UI_REVIEW.md](ACCOUNT_UI_REVIEW.md) để biết phần đã chạy và giới hạn còn lại. Các thiết kế MVP bên dưới không đồng nghĩa đã triển khai toàn bộ.

GAVIX là nền tảng khám phá, chơi và chia sẻ game của cộng đồng sáng tạo, bao gồm game được làm bằng AI. MVP xây dựng một vòng lặp hoàn chỉnh: **tạo tài khoản → đăng game HTML5 → kiểm tra và kiểm duyệt → phát hành → chơi → lưu thư viện và phản hồi**.

## 1. Kết luận đề xuất

- Next.js + TypeScript cho web; Java Spring Boot theo Modular Monolith cho nghiệp vụ; PostgreSQL cho dữ liệu, phiên đăng nhập và hàng đợi công việc nhỏ.
- Upload trực tiếp tới R2 private bằng URL ký ngắn hạn. Tiến trình xử lý file riêng tải, kiểm tra, giải nén và quét; không chạy code game trên máy chủ.
- Game được phục vụ qua Cloudflare Worker + cache + R2 private, trên **tên miền đăng ký riêng**, mỗi release có hostname riêng. Nội dung game không đi qua Next.js/Spring Boot/VPS.
- Chưa dùng Redis, Kubernetes, microservices, Elasticsearch, payment hoặc launcher.
- Lộ trình tham chiếu **16 tuần + 2 tuần dự phòng**, hai developer toàn thời gian; backlog 90 task, 86 ngày công tập trung, trong đó D2 là đường găng. Cần xác nhận năng lực, ngân sách và thời gian kiểm duyệt; đây chưa phải cam kết giao hàng.

## 2. Kết quả kiểm tra workspace

Đã kiểm tra workspace chuẩn bị trước khi đề xuất cấu trúc. Các kết quả dưới đây ghi nhận thời điểm bắt đầu lập kế hoạch, trước bước khởi tạo repository:

- `git rev-parse --show-toplevel`: không phải repository Git, kể cả các thư mục cha.
- `rg --files --hidden`: không tìm thấy mã nguồn, manifest hoặc tài liệu dự án trước khi tạo bộ kế hoạch này.
- Ban đầu chỉ có hai thư mục `work/` và `outputs/`, không có file bên trong.
- Không có remote GAVIX được cung cấp. Không suy luận repository GAVIX từ các dự án khác của người dùng.
- Không khởi tạo Git, cài dependency, tạo ứng dụng, viết migration, push hoặc deploy trong bước lập kế hoạch.

Cấu trúc monorepo trong [ARCHITECTURE.md](ARCHITECTURE.md) là baseline thiết kế; phần web/backend/contract đã được triển khai, các module game còn theo roadmap. `docs/` là bản chính; bản trong `outputs/` là snapshot bàn giao, không phải nguồn tài liệu thứ hai để chỉnh sửa.

## 3. Cách đọc và giao việc

| Tài liệu | Mục đích | Người cần đọc |
|---|---|---|
| [PRODUCT.md](PRODUCT.md) | Phạm vi, user stories, giới hạn MVP, giả định | Cả nhóm, chủ sản phẩm |
| [UX.md](UX.md) | Hướng thiết kế giống nền tảng game, màn hình, i18n | Developer 1; Developer 2 đọc state/error |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Sơ đồ hệ thống, module, upload/play/publish flow | Cả nhóm |
| [DECISIONS.md](DECISIONS.md) | Quyết định kiến trúc và đánh đổi | Cả nhóm |
| [DATABASE.md](DATABASE.md) | Schema logic, ràng buộc, index, lifecycle | Developer 2; Developer 1 đọc DTO mapping |
| [API.md](API.md) | Contract, quyền truy cập, payload, lỗi, trạng thái | Cả hai trước khi làm song song |
| [SECURITY.md](SECURITY.md) | Threat model, upload, cách ly, moderation | Cả nhóm |
| [OPERATIONS.md](OPERATIONS.md) | Hạ tầng, chi phí, capacity, CI/CD, backup | Developer 2 |
| [TESTING.md](TESTING.md) | Kiểm thử theo phase và cổng production | Cả nhóm |
| [ROADMAP.md](ROADMAP.md) | Milestone, phụ thuộc, lịch và đường găng | Cả hai, chủ sản phẩm |
| [TASKS.md](TASKS.md) | Task giao trực tiếp: owner/dependency/deliverable/AC/status | Cả nhóm |
| [AGENTS.md](AGENTS.md) | Quy tắc coding, Git, phối hợp và agent | Cả hai, mọi agent |
| [REVIEW.md](REVIEW.md) | Tự review, sửa thiết kế, rủi ro còn lại | Người duyệt |
| [SOURCES.md](SOURCES.md) | Tài liệu chính thức và phạm vi xác minh | Cả nhóm |

## 4. Các giả định cần phê duyệt

| ID | Đề xuất làm cơ sở lập kế hoạch | Người xác nhận | Mốc cần chốt |
|---|---|---|---|
| A01 | “Game bằng AI” là game do creator tạo bên ngoài rồi upload; chưa có AI editor/generation trong GAVIX | Chủ sản phẩm | P0 |
| A02 | MVP miễn phí, HTML5 self-contained; ZIP ≤100 MiB, không backend của game, không desktop build | Chủ sản phẩm + D2 | P0 |
| A03 | 2 developer toàn thời gian, trung bình 70% thời gian dành cho task dự án sau họp/review/hỗ trợ | Cả nhóm | P0 |
| A04 | Creator cần email đã xác minh và được cấp quyền trong beta; người chơi có thể chơi không đăng nhập | Chủ sản phẩm | P0 |
| A05 | Tất cả release công khai được người có vai trò moderator duyệt; cần người trực kiểm duyệt và xử lý report | Chủ sản phẩm | Trước beta |
| A06 | Ngân sách dự phòng vận hành khoảng 70–160 USD/tháng ở quy mô ban đầu; chưa gồm công lao động, thuế, quảng bá | Chủ sản phẩm | Trước mua dịch vụ |
| A07 | Có hai tên miền đăng ký khác nhau cho ứng dụng và game; tên minh họa chưa được kiểm tra quyền sở hữu | Chủ sản phẩm + D2 | P0 |
| A08 | Ưu tiên Việt Nam/Đông Nam Á, UI vi/en; game tự khai báo ngôn ngữ/điều khiển | Chủ sản phẩm | P0 |
| A09 | Không định vị sản phẩm dành riêng cho trẻ em; age policy, quyền nội dung và điều khoản cần người có chuyên môn duyệt theo thị trường thực tế | Chủ sản phẩm | Trước public beta |

Người dùng đã duyệt baseline kế hoạch. Việc phê duyệt không chứng minh ngân sách, domain hoặc các điều kiện kỹ thuật đã sẵn sàng; các mục cần xác minh vẫn được xử lý tại gate tương ứng. Nhóm hiện có ba người, xem phân công cập nhật trong HANDOFF_TEAM_3.md; ước lượng hai người ở baseline không phải cam kết lịch mới.

## 5. Lịch sử phê duyệt và khởi tạo repository

Ngày **12/11/2026**, chủ dự án đồng ý với bộ kế hoạch và yêu cầu tạo repository GitHub, mời tài khoản `nkhanh23` cộng tác. Các ADR chuyển sang **ACCEPTED ở mức baseline thiết kế**, với các spike và điểm xác minh vẫn bắt buộc. Tại thời điểm khởi tạo chỉ có tài liệu; sau đó đã triển khai UI/account và hợp nhất frontend/backend vào main theo yêu cầu tiếp theo.

Repository private `dangthailinh/gavix` hiện chứa cả code và tài liệu. Trạng thái thực hiện xem TASKS/HANDOFF_TEAM_3, bằng chứng xem CHANGES_2026-11-12. Chưa deploy website production; việc push source GitHub không đồng nghĩa đã có website công khai.

## 6. Chạy ứng dụng hiện tại

Chạy PostgreSQL, backend Java 21 và frontend bằng pnpm theo [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md) hoặc [README root](../README.md). FE dùng `pnpm dev` từ root; kiểm tra bằng `pnpm contracts:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Backend dùng Maven Wrapper trong `apps/backend`.

OAuth thật vẫn chờ credentials; game upload/play chưa có. GitHub Actions đã khôi phục: full CI trên main `b95b6bc` pass ở [run 43189305673](https://github.com/dangthailinh/gavix/actions/runs/43189305673). Xem [bằng chứng và lịch sử chẩn đoán](CI_STARTUP_DIAGNOSTIC.md); CI xanh không thay thế nghiệm thu live OAuth/staging/production.

Docker đầy đủ từ nhánh tích hợp được mô tả ở [DOCKER.md](DOCKER.md) và [infra/README.md](../infra/README.md); kiểm chứng local ở [verification/merge-main.md](verification/merge-main.md). Không áp migration lên DB cũ trước khi đọc MIGRATIONS.md.
