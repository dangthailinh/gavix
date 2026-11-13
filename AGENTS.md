# GAVIX — Quy tắc làm việc

- Làm đúng yêu cầu hiện tại, không tự push/publish/deploy. Chưa có OAuth credentials; không thêm bypass/mock login vào ứng dụng để che thiếu cấu hình.
- Không dùng skill `sites` hoặc `visualize` trừ khi chủ dự án yêu cầu đích danh.
- Đọc `docs/ACCOUNT_SETUP.md` cho slice đã triển khai; các docs MVP còn lại là đích thiết kế, không phải toàn bộ tính năng đã tồn tại.
- D1 (`dangthailinh`) sở hữu `apps/web`, D2 (`nkhanh23`) sở hữu `apps/backend`, D3 (`tranvinhmanhhung`) sở hữu CI/infra/QA; thay đổi `packages/api-contract` cần hai bên review. Không để backend tin user ID/role từ body frontend.
- Feature branches, commit nhỏ; không ghi đè thay đổi chưa commit của người khác. Secret/config thật, local DB, build và fixture kiểm thử không commit.
- Frontend strict TypeScript, component/module theo trách nhiệm, strings vi/en tập trung, trạng thái lỗi/trống thật. Logo gốc do người dùng cấp phải được giữ lại.
- Backend dùng constructor injection, SQL tham số, Flyway migration. Không sửa migration đã áp dụng ở môi trường chia sẻ; thêm migration mới.
- Sau thay đổi chạy lint/typecheck/test/build phù hợp; UI phải mở browser thật desktop/mobile. Auth có kiểm thử âm CSRF/state/ownership/logout. Không tuyên bố Google/GitHub live login đã pass bằng mock principal.
- R2 chưa có. Drive scan/review và HTML5 gateway đã có ở slice tích hợp; đọc docs/HTML5_COMMUNITY_SETUP.md. Không phục vụ hoặc chạy ZIP do người dùng chọn ở platform origin; không bỏ qua scan/moderation khi thiếu cấu hình.
- Xem thêm workflow và module boundaries trong `docs/AGENTS.md`. Yêu cầu mới của người dùng có ưu tiên hơn baseline cũ.

- Một backend trong `apps/backend`, một OpenAPI trong `packages/api-contract`; sinh type bằng `pnpm contracts:generate`, kiểm bằng `pnpm contracts:check`. Đọc `docs/HANDOFF_TEAM_3.md` và `docs/MIGRATIONS.md`. Mọi PR cập nhật change log Markdown, config/migration và bằng chứng test. Java 21, PostgreSQL 18.6, Node 24.18.0. Không thêm migration mới vào initializer lịch sử; dùng `db/upgrade`.
