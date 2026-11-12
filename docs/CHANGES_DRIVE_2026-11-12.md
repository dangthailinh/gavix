# Drive beta — thay đổi ngày 12/11/2026

Yêu cầu: ưu tiên Google Drive cho game tải về, R2 để sau; chủ dự án chưa có OAuth Drive, cần chuẩn bị cấu hình/hướng dẫn. Nhánh `codex/google-drive-game-storage`, base `6440217`. D2 owner storage/schema/API, D1 UI/contract, D3 scanner/QA. Không deploy website production.

## Thay đổi

- Thêm module `com.gavix.games`: private resumable upload, quota, encrypted upload capability, durable scan/review/publish/withdraw worker; không chuyển file upload/public download qua VPS. Stream private bytes qua API chỉ lúc quét.
- Thêm migration upgrade 004 và OpenAPI 0.3; type FE sinh từ contract. Identity cung cấp boundary kiểm creator và exception chung, không thay provider-login token policy.
- Studio vi/en có upload/progress/resume/withdraw/version/list; giữ công cụ HTML5 chuẩn bị local trong mục mở rộng. Cửa hàng đọc game đã duyệt thật; màn hình moderation và native download qua Drive. CSP chỉ mở Google upload endpoint ở connect-src.
- Tách cấu hình Drive khỏi Google login, mặc định tắt. Script consent loopback tạo folder private/khóa/token, không in secret. Overlay scanner riêng, không cần S3/R2.

## Review và giới hạn

Đã tự review ranh giới token/owner/CSRF, publish-before-scan, idempotency/quota, interrupted upload, thu hồi đồng thời publish, session sống lâu sau cancel, giới hạn streaming và lỗi scanner. Mã quét không thực thi game; fail closed, chỉ explicit OK + hash đúng mới chờ duyệt. File sau phát hành có thể truy cập qua link Drive đã chia sẻ: không DRM; Drive owner là trusted operator. Xóa Drive là bất đồng bộ nên lỗi provider có thể trì hoãn thu hồi link, catalog ẩn trước.

Peer review D2/D3 còn cần trước merge theo quy trình nhóm; nhất là contract/schema và Drive/ClamAV boundary. Không có credentials để nghiệm thu Drive thật. Xem cấu hình, migration, rollback và checklist đầy đủ trong [DRIVE_STORAGE.md](DRIVE_STORAGE.md).

## Bằng chứng kiểm thử

- Local: backend compile + 4 Drive/ClamAV protocol tests pass; FE lint/typecheck, 6 unit tests, contract generation/check và production build pass; setup script syntax và Compose overlay validation pass.
- PostgreSQL/container tests: chạy qua GitHub Actions theo lựa chọn của chủ dự án vì Docker local đang tắt. Kết quả/run URL sẽ cập nhật sau CI trên head của PR.
- Browser desktop/mobile: đang kiểm tra; chưa đánh dấu pass trước khi có runtime evidence.
- Google Drive/OAuth/ClamAV signatures thật: **chưa kiểm chứng**, cần credentials và môi trường scanner.

## Task tiếp theo

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Trạng thái |
|---|---|---|---|---|---|
| DRIVE01 | D2 | Account baseline | Storage/schema/API/private upload/publish worker | Protocol + PostgreSQL negative/race tests, contract cùng FE | Đang nghiệm thu CI |
| DRIVE02 | D1 | DRIVE01 contract | Studio/catalog/moderation vi/en | Lint/types/build, desktop/mobile, lỗi/trống đúng | Đang kiểm browser |
| DRIVE03 | D3 | DRIVE01 | Scanner overlay/config/runbook | Compose valid, no public scanner port, EICAR/limits/live signatures | Config đã có; live gate chờ môi trường |
| DRIVE04 | D2 | Chủ dự án tạo OAuth Drive + login; DRIVE03 | Kết nối và nghiệm thu staging | Upload/resume/quarantine/scan/review/download/revoke thật | Chờ credentials |
| DRIVE05 | D3 | DRIVE04 + peer review | Production rollout/monitor/restore | TLS, secrets, freshness/quota alarms, restore/rollback được diễn tập | TODO; chưa có quyền deploy production |
