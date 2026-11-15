# Profile UI — tích hợp API và trải nghiệm web

Ngày 14/11/2026, branch `codex/profile-api`. Owner UI D1, API D2; D1/D2 review contract, D3 review migration/runtime. Đây là phần mở rộng theo yêu cầu sau slice API; không có push/merge/production deployment.

Cập nhật bố cục theo ảnh Steam/Epic ngày 15/11: [change log và phạm vi kiểm chứng mới](CHANGES_PROFILE_LAYOUT_2026-11-15.md). Các kết quả 10/10 API browser bên dưới là mốc 14/11; xem change log mới cho kết quả sau đổi bố cục.

## Màn hình và đường đi

| Route | Nội dung |
|---|---|
| `/vi/profile`, `/en/profile` | Hồ sơ của người đang đăng nhập |
| `/{locale}/profiles/{uuid}` | Hồ sơ công khai theo ID; query `section=comments` mở thẳng bình luận |
| `/{locale}/u/{handle}` | Liên kết chia sẻ theo handle |
| `/{locale}/profile/settings` | Tên/handle/bio/locale, avatar/banner, privacy, game nổi bật |
| `/{locale}/friends` | Bạn bè, lời mời nhận/gửi, block; `?tab=incoming` mở lời mời |
| `/{locale}/notifications` | Thông báo cộng đồng, tải thêm và đánh dấu đọc |
| `/{locale}/moderation` | Thêm queue profile riêng, xem ảnh được bảo vệ, ẩn/bỏ qua/khôi phục có lý do |

Header đưa người đăng nhập tới hồ sơ, có biểu tượng thông báo cộng đồng riêng với Studio. Menu mobile, trang account, tên creator và tác giả review/comment đều có đường tới profile. Giữ logo gốc, phần bảo mật/kết nối và thông báo Studio. OAuth/password chỉ cho phép return path nội bộ đã kiểm định, gồm các trang profile mới.

## Trải nghiệm và chính sách

- Bố cục avatar/banner, game nổi bật và từng nhóm nội dung có cursor. Không trình bày số 0 cho phần riêng tư; giữ trạng thái khóa/404 đúng API. Chưa có UI thành tích/XP/giờ chơi giả.
- Nút xã hội theo `viewer` từ API, không tải toàn bộ danh sách bạn bè để đoán quan hệ. Kết bạn/accept/block/unblock/follow đều gọi API thật, dùng CSRF và owner từ session.
- Các form riêng chia sẻ version: cập nhật tên rồi ảnh/riêng tư không tạo xung đột nội bộ. Hai GET mở editor phải có version khớp; 412 giữ bản nháp, yêu cầu tải bản mới và xác nhận trước khi bỏ bản nhập.
- Xem trước ảnh local trước khi upload; kiểm PNG/JPEG, 2 MiB, 4096 px/8 triệu pixel tại client và server. Ảnh có quyền riêng tư lấy trực tiếp, không qua image optimizer/cache dùng chung.
- Picker chỉ lấy catalog đã phát hành, tối đa 6 game; dữ liệu tải khi mở picker. Từng section profile chỉ tải khi cần, cursor chống lặp. Response phân biệt theo người xem, hủy request cũ khi chuyển trang/tài khoản.
- Thông báo polling 30 giây khi trang hiện, không polling nền liên tục. Studio giữ luồng riêng. Lỗi có retry, empty/locked có nội dung thật; thao tác destructive có xác nhận bằng dialog native, hỗ trợ Escape/focus.
- Mobile không tràn ngang trang; nav nhiều mục cuộn trong chính vùng nav, input 16 px, nút tối thiểu 44 px. Giảm animation theo reduced-motion. Strings mới tập trung vi/en trong `profile-i18n.ts`.

## Kiểm chứng

- Baseline Direct Python Playwright: trang chủ/account guest desktop 1440×900 và mobile 390×844, không overflow/page error; xác nhận thiếu profile UI.
- AGY bị tool review từ chối trước khi chạy với “blocked by policy”; không thử lại. Tất cả bằng chứng browser là **Direct Python Playwright / installed Google Chrome**.
- Nghiệm thu **10/10 luồng** trên frontend thật nối Spring Boot và PostgreSQL 18.6 dùng một lần. Session/password/CSRF thật, chỉ Turnstile được thay trong test source; không dùng tài khoản/cookie cá nhân và không thêm login bypass vào runtime.
- Luồng: public profile và cursor 23 comment; privacy/count; ETag stale giữ draft và version chung; preview/upload ảnh và loại SVG; giới hạn showcase; follow/invite/accept/block/unblock; comment/notification/read; report/hide/restore; touch/scroll/responsive/English; guest gate/404.
- 8 screenshot, tất cả `scrollWidth == innerWidth` tại 1440/390; tab có scrollLeft thực, trang có scrollY thực; không page error. Bằng chứng ignored: `.local/profile-ui-real/report.json`, `.local/profile-ui-real/*.png`, `.local/profile-ui-real-qa-final.log`.
- Backend verify **183/183 pass**, frontend Vitest **33/33 pass**, Swagger JavaScript **6/6 pass**, lint/typecheck/contracts và production build pass trên Node 24.18.0. Script QA đã kiểm tra cú pháp bằng `py_compile`.
- Không đại diện cho nghiệm thu Google/GitHub/Turnstile live hoặc Safari/iOS thật.

## Tái chạy browser với dữ liệu cách ly

Yêu cầu Docker, Java 21, frontend local cổng 3000, Python Playwright/Pillow và Google Chrome đã cài. Không cài package/browser tự động.

1. Terminal root đặt `GAVIX_PROFILE_BROWSER_QA=1`; chạy `apps/backend/mvnw.cmd -B -ntp -f apps/backend/pom.xml -Dtest=ProfileBrowserHarness test`.
2. Đợi `.local/profile-ui-real/runtime.json` mới được tạo; harness giữ API/DB test hoạt động. Harness không được chạy trong suite mặc định và không đóng gói vào JAR runtime.
3. Terminal khác chạy `python scripts/profile-ui-qa.py` từ root. Browser context mới nối API test bằng route proxy; không mock kết quả nghiệp vụ.
4. Sau kiểm tra tạo file rỗng `.local/profile-ui-real/stop` để kết thúc harness và giải phóng DB test. Đọc report JSON/exit code của Python; một test harness kết thúc không tự chứng minh browser pass.

## File chính

- `apps/web/src/components/profile/`: page/content, settings, media/featured editors, social, notifications, moderation, UI chung.
- `apps/web/src/app/[locale]/{profiles/[id],u/[handle],profile/settings}/page.tsx`, `[section]/page.tsx`, `profile.css`, locale layout.
- `apps/web/src/lib/{profile,profile-i18n,use-cursor-page}.ts`, `profile.test.ts`, `use-resource.ts`, `account-auth.ts`/test.
- `account.tsx`, `shell.tsx`, `game-detail.tsx`, `game-community.tsx`, `game-moderation.tsx`: liên kết vào luồng hiện hữu.
- Backend `ProfileViewerService`, `ProfileDtos`, `ProfileReadService`, `SafeReturnPath`; tests `ProfileIntegrationTests`, `ProfileReturnPathTests`, `ProfileBrowserHarness`.
- Canonical OpenAPI/generated TS và `scripts/profile-ui-qa.py`; không thêm dependency runtime hoặc migration mới ngoài migration profile đã chuẩn bị.

## Local migration và bàn giao

- Database local `gavix_studio_merge_20261113` được sao lưu bằng `pg_dump` custom format trước upgrade: `.local/profile-local-upgrade/before-profile-20261114-134553.dump` (1.232.006 bytes). Backup chứa dữ liệu local, không commit/chia sẻ.
- Build lại image `gavix-api:studio-local`, chỉ recreate service `api` trong compose project `gavix-studio-local`; container đã `healthy`. Flyway áp dụng `202611140001`, backfill settings cho đủ 3/3 tài khoản hiện hữu.
- So sánh count và hash nội dung của 21 bảng có trước upgrade: 20 bảng dữ liệu không đổi; chỉ `flyway_schema_history` thay đổi. Không thêm tài khoản fixture vào DB local. Evidence: `.local/profile-local-upgrade/{before,after}.json`.
- Direct Python Playwright kiểm tra thêm frontend thật cổng 3000 → API local 8098, không route intercept: guest profile HTTP 200, `no-store`, viewer DTO, không PII, phần riêng tư khóa và settings yêu cầu đăng nhập. Desktop 1440/mobile 390 không tràn ngang hoặc page error. Evidence: `.local/profile-local-upgrade/browser-smoke.json`.
- Mở `http://127.0.0.1:3000/vi/profile`, `/vi/profile/settings`, `/vi/friends`, `/vi/notifications`; cần session hợp lệ cho trang cá nhân. Không thay cấu hình/password/OAuth/Drive thật, không thêm login bypass; live OAuth/SMTP/Turnstile chưa nghiệm thu trong lượt này.
- Không đưa backup, credentials, ảnh fixture hoặc artifact build vào Git. Giữ nguyên thay đổi có trước trong `apps/web/next-env.d.ts`, SHA-256 trước/sau `0F70629890B72A0A82E91972CC032C04B658B26C265373CB711CF576BFBF8FCC`.
- Hoàn thành implementation và nghiệm thu local. Cần D1/D2 review contract và D3 review migration/runtime trước merge; chưa push/merge/deploy production. Rollback theo [MIGRATIONS.md](MIGRATIONS.md), giữ schema/dữ liệu và chặn đường đọc từ backend cũ không hiểu privacy.
