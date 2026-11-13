# GAVIX — HTML5 và cộng đồng (13/11/2026)

Phạm vi đã được chủ dự án duyệt: triển khai và nghiệm thu ở môi trường cách ly; domain/OAuth/Drive/Turnstile/SMTP thật bổ sung sau. Không deploy production hoặc giả lập đăng nhập trong runtime.

## Quyết định
- Nhánh `codex/html5-community` tích hợp main có account #8 và Drive #7. PR tích hợp thay thế #7; không merge lại migration 004 sau đó.
- Drive giữ ZIP, gateway Nginx riêng phục vụ file đã quét/giải nén/duyệt. Backend chỉ cấp metadata và kiểm tra trạng thái; không relay game assets.
- Iframe và CSP sandbox chỉ cho script; không same-origin, popup, form, worker hay quyền thiết bị. MVP dành cho HTML5 đóng gói tự chứa, không cần tài khoản/storage/network bên ngoài. Không hứa giới hạn CPU/RAM trình duyệt bằng iframe.
- Thư viện, review, comment, follow trong PostgreSQL; phân trang, unique constraints, verified account và giới hạn spam. Dữ liệu cộng đồng plain text, có báo cáo và moderator ẩn.
- Chưa có domain/key thật: chỉ nghiệm thu tự động với PostgreSQL/container riêng và browser local; không coi provider mock là live provider pass.

## Thứ tự và điểm kiểm chứng
1. Hợp nhất contract/migration; kiểm chứng nâng từ main 005 và hai lịch sử initializer.
2. Library/community + API/UI và kiểm thử ownership/CSRF/rate/moderation.
3. ZIP extraction + gateway + player; kiểm thử traversal/bomb/hash/revoke/network/cookie separation.
4. CI container smoke/backup restore, desktop/mobile browser; bàn giao MD và PR. D1/D2 review contract, D2 schema/security, D3 infra.
