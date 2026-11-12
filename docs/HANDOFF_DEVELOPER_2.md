# GAVIX — Bàn giao backend cho Developer 2

Owner: `nkhanh23`. Tài liệu đã cập nhật sau hợp nhất và dọn repository ngày 12/11/2026; quy trình chung của cả ba người nằm trong [HANDOFF_TEAM_3.md](HANDOFF_TEAM_3.md).

## Source hiện tại

- Backend duy nhất: [apps/backend](../apps/backend/), Java 21 / Spring Boot / JDBC / PostgreSQL.
- Frontend đầy đủ: [apps/web](../apps/web/), Next.js / TypeScript, [hướng dẫn FE](../apps/web/README.md).
- Contract: [packages/api-contract](../packages/api-contract/), một OpenAPI và generated types.
- Hai thư mục gốc `backend/` và `frontend/` đã bỏ; không khôi phục scaffold cũ khi rebase/cherry-pick.

## Bắt đầu làm việc

1. Commit/stash công việc riêng, fetch rồi tạo nhánh task từ main mới nhất.
2. Chạy PostgreSQL và backend theo [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md). Không dùng hướng dẫn H2 cũ.
3. Nếu đã có database, chọn đúng lịch sử Flyway trong [MIGRATIONS.md](MIGRATIONS.md). Thêm migration mới vào `db/upgrade`, không sửa checksum initializer.
4. Đổi contract cùng D1, chạy `pnpm contracts:generate` rồi `pnpm contracts:check`; backend chạy Maven Wrapper `verify` với PostgreSQL thử nghiệm biệt lập.
5. Ghi thay đổi, config/migration và bằng chứng vào change log của PR. Task tiếp theo và owner xem [HANDOFF_TEAM_3.md](HANDOFF_TEAM_3.md).

Nhánh `feat/docker-setup` dựa trên cấu trúc cũ cần rebase/cherry-pick có chọn lọc; đối chiếu `infra`, CI và đường dẫn backend trên main. Chưa có live OAuth credentials, R2/scanner/player hoặc production deployment. Xem [thay đổi đã merge](CHANGES_2026-11-12.md) và [tình trạng CI](CI_STARTUP_DIAGNOSTIC.md).

Bản bàn giao trước hợp nhất được giữ tại [commit 8a6bbf2](https://github.com/dangthailinh/gavix/blob/8a6bbf2d0e928a604eeff33784b8e53153023107/docs/HANDOFF_DEVELOPER_2.md) để tra lịch sử, không dùng làm hướng dẫn chạy hiện tại.
