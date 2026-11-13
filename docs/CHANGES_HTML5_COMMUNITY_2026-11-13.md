# Thay đổi HTML5/community — 13/11/2026

## Phạm vi

Nhánh `codex/html5-community` tích hợp main đã merge tài khoản #8 và source Drive #7. Thêm origin HTML5 cách ly, library thật, review/comment/follow, báo cáo/kiểm duyệt và kiểm thử vận hành container. Không deploy production; chủ dự án bổ sung domain/keys sau.

## Dành cho người tiếp quản

| Phần | File/module | Owner/reviewer |
|---|---|---|
| Public game/detail + HTML5 scan/publish/revoke | `games/PublicGames`, `SafeHtmlArchive`, `Html5Publisher`, `ReleaseJobs` | D2; D3 review security/infra |
| Library/community | `community/*`, migration 202611130002 | D2; D1 review contract |
| UI vi/en | `game-detail`, `game-player`, `game-community`, `game-library`, `community-moderation` | D1; D3 QA |
| Gateway/CI | `infra/game-gateway`, `infra/compose/html5.yaml`, `scripts/smoke-html5.mjs` | D3; D2 review |
| Contract | `packages/api-contract/openapi.yaml` → `generated.ts` | D1 + D2 |

Main đã có migration 005 trước khi merge Drive. Vì 004 chưa phát hành vào main, đổi version Drive thành `202611130001`; giữ nguyên SQL và migrations account đã phát hành. Community `130002`, HTML5 `130003`. Nhánh này thay thế PR #7: không merge lại PR #7 cũ để đưa 004 trở lại. Nếu DB riêng đã chạy 004 của nhánh thử nghiệm, dừng và kiểm kê với D2; không xóa history hoặc tự bật outOfOrder. Test nâng từ main 005 được thêm trong MigrationUpgradeTests.

Đã sửa xung đột contract và anchor YAML trùng từ các nhánh, sinh lại type từ một contract duy nhất. Không dùng generated file merge tay làm nguồn.

## Kiểm chứng tại thời điểm soạn

- Local: 8 test ZIP/Drive protocol pass; lint, TypeScript, FE build, OpenAPI generation/check và audit production dependencies pass.
- Đã thêm test DB cho library ownership/idempotency/tombstone, verified review/comment/follow, moderation, rate limit và HTML5 publication/revoke. Docker local chưa chạy; kết quả PostgreSQL và gateway đang chờ CI.
- Browser desktop/mobile và kết quả CI sẽ được cập nhật trước bàn giao. Mock storage/scanner trong integration suite chỉ kiểm tra state/ownership, không chứng minh Google Drive/ClamAV live hoạt động.

Xem cấu hình, giới hạn, rollback và checklist live ở [HTML5_COMMUNITY_SETUP.md](HTML5_COMMUNITY_SETUP.md). Task/AC tại [../tasks/todo.md](../tasks/todo.md).

CI vòng đầu bắt lỗi truy cập field trực tiếp trên Spring repository proxy; đã chuyển toàn bộ SQL ghi vào phương thức repository. Test giữ nguyên hành vi nghiệp vụ, sửa kỳ vọng validation về 422 theo error contract hiện có.

Nghiệm thu browser Edge desktop và mobile 390×844 đã kiểm tra lưu/bỏ game, follow/unfollow, review/comment plain text, UI vi/en, retry sau 503 và tự unmount iframe khi revoked. Game fixture tương tác tăng counter; nội dung trong frame xác nhận cookie/parent DOM/storage/external fetch bị chặn, fetch asset nội bộ thành công. Dữ liệu fixture/screenshot chỉ ở .local, không commit. Bổ sung HEAD preflight không credentials để báo lỗi khi game host mất kết nối.

Tự review bổ sung deadline đóng stream download HTML5 (timeout headers chưa đủ), hạn mức inode/entries, phân biệt ZIP hỏng thành lỗi vĩnh viễn, test hash/immutable retry/delete và Retry-After cho giới hạn spam. Gateway CI vòng hai không khởi động; bổ sung toàn bộ temp paths dưới /tmp, nginx -t trước start và log gateway ở cleanup. Kết quả sau sửa đang chờ chạy lại.

Nginx read-only `nginx -t` đã pass. Tự review thêm MIME `.mjs`/font/audio; smoke dùng module để kiểm header JavaScript thay vì chỉ kiểm HTML 200.

Bổ sung restore drill có dữ liệu cộng đồng thật trong PostgreSQL cách ly, đối chiếu fingerprint toàn bộ 7 bảng sau pg_dump/pg_restore. Cập nhật copy Studio/community/privacy vi/en để phản ánh HTML5 và dữ liệu cộng đồng mới; không công bố policy production.

Review ZIP bổ sung kiểm tra central directory trước khi cấp phát, đếm cả thư mục ngầm và chặn xung đột file/thư mục. 10 test archive/publisher local pass. Smoke gateway tìm ra Host mặc định lấy tên upstream có dấu gạch dưới, Tomcat từ chối 400; đặt Host nội bộ `api`, vẫn bỏ toàn bộ cookie/authorization từ người chơi. Kiểm tra CSP phân biệt token `unsafe-eval` với quyền WASM hạn chế `wasm-unsafe-eval`.
