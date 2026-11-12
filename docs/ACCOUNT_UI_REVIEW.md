# GAVIX — Review UI và tài khoản, 12/11/2026

> Tài liệu lịch sử trước hợp nhất. Nguồn hiện tại: [HANDOFF_TEAM_3.md](HANDOFF_TEAM_3.md), [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md), [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md). Các lệnh H2, test count và trạng thái nhánh bên dưới mô tả thời điểm cũ.

Ghi chú bàn giao sau review: chủ dự án đã yêu cầu push source GitHub để D2 tiếp tục. Đã tích hợp nguyên vẹn scaffold `c99777f` từ main; xem [HANDOFF_DEVELOPER_2.md](HANDOFF_DEVELOPER_2.md). Các mô tả “chưa push” dưới đây ghi nhận thời điểm kết thúc implementation trước yêu cầu mới; chưa có deployment website production.

## Kết quả và phạm vi

Đã triển khai local trên nhánh `feat/account-platform-ui`: Next.js storefront lấy cảm hứng bố cục Steam, logo người dùng cấp, navigation hai tầng, thể loại/tìm kiếm/empty state, vi/en, login Google/GitHub, account profile/connections/security và Creator Studio ba bước. Không có game/metrics/account giả trong ứng dụng. Không push hoặc deploy implementation.

Backend Spring Boot có OAuth authorization, state/PKCE/Google OIDC, lưu danh tính theo provider+subject, server session JDBC, CSRF, profile validation/ownership/optimistic lock và logout. Google/GitHub chưa có credential nên đang disabled. Provider thật chưa đăng nhập E2E. PostgreSQL là cấu hình mặc định nhưng kiểm thử hiện dùng H2 local/in-memory, không khẳng định đã production-ready.

Studio chỉ chọn tệp tại máy, kiểm tra tên/size, render ảnh preview và xuất metadata JSON. Không đọc/chạy nội dung ZIP, không kiểm chứng index.html, không quét malware, không tải R2 hoặc phát hành. Nút chơi bị khóa và có giải thích. Dữ liệu nhập chưa lưu server; refresh hoặc rời trang làm mất bản chưa export. JSON không bao gồm bytes ảnh/ZIP; người dùng giữ các tệp này riêng.

## Bằng chứng kiểm chứng

| Kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| `pnpm lint` / `pnpm typecheck` | PASS qua ESLint và TypeScript CLI tương ứng | Static analysis |
| `pnpm test` | 2 tests PASS | ZIP định dạng/size/empty và export không giả publication |
| `pnpm build` | PASS, production Next build | Local, chưa deploy |
| `./mvnw.cmd test` | 13 tests PASS, 0 failure/error | H2 và mock OAuth principal boundary |
| Account identity | Provider+subject idempotent, email không merge, suspended identity bị từ chối | Concurrent PostgreSQL race còn gate |
| API | Guest 401; missing CSRF 403; provider disabled 503; profile version conflict; handle unique; invalid input/unknown id 400 | Chưa có edge rate limit |
| OAuth boundary | Authorization có state/nonce/PKCE; Host spoof không đổi callback; callback thiếu state bị chặn; principal được thay bằng UUID | Không gọi Google/GitHub live token/consent |
| Session HTTP integration | Random-port server thật, JDBC serialization round-trip, cookie HttpOnly/SameSite/path, private no-store, logout xóa DB session và cookie replay 401 | Không phải test restart PostgreSQL hoặc live login fixation |
| Edge Chromium browser | 1440×1000 desktop, 390×844 mobile; guest routes, search/reset, vi/en, menu, no horizontal overflow, skip link | Browser emulation, chưa điện thoại thật/Firefox/WebKit |
| Studio browser | Thiếu fields/ZIP và sai extension bị chặn; ZIP chọn local; preview/play disabled; JSON download thành công | Không có storage/scan pipeline |
| Account browser | Fixture riêng: profile save gửi If-Match+CSRF, header cập nhật tên, connections/security, logout về guest, mobile không tràn | Fixture nằm ở automation, **không có bypass trong app**, không phải OAuth E2E |
| Browser production console | 0 errors trong hai kịch bản kiểm tra cuối | Chỉ các luồng đã nêu |
| npm production audit | 0 advisory tại thời điểm chạy | Không phải chứng nhận không có vulnerability; chưa Java CVE scan |
| Logo | SHA-256 asset copy trùng ảnh người dùng | Giữ nguyên bitmap, chỉ CSS crop/filter để phù hợp nền tối |

Screenshot bàn giao nằm trong `outputs/gavix-ui/`: `store-desktop.png`, `login-desktop.png`, `login-mobile.png`, `store-mobile-en.png`, `studio-preview.png`, `studio-mobile-preview.png`, `account-fixture-desktop.png`, `account-fixture-mobile.png`. Ảnh account có fixture, không đại diện dữ liệu người dùng thật. Scratch browser scripts ở `work/`, không được đóng gói vào ứng dụng.

## Thiếu sót phát hiện và sửa khi tự review

1. **Session store chưa thực sự bật với Boot 4:** thay dependency thư viện thuần bằng `spring-boot-starter-session-jdbc`, thêm regression test bean và HTTP persistence/logout. Đây là lỗi chức năng đã sửa, không chỉ đổi tài liệu.
2. **Schema timestamp không có default:** insert account/identity dùng CURRENT_TIMESTAMP rõ ràng; Flyway và account tests pass.
3. **Root layout i18n:** chuyển html/body vào root locale layout đúng Next, root URL redirect qua route handler. `html lang` đổi en/vi được kiểm chứng.
4. **Mobile menu hiện dư trên desktop:** sửa specificity CSS; kiểm tra lại ảnh desktop/mobile.
5. **Tên header không cập nhật sau save:** cập nhật shared session view sau response profile thành công; browser fixture xác nhận.
6. **Script policy:** thêm CSP nonce theo Next, không unsafe-inline scripts; test browser production không có CSP errors trong flow đã kiểm tra.
7. **Contract/README cũ vẫn nói chưa implementation/password-first:** thêm ADR-009, account setup/OpenAPI và bảng task AU; baseline game pipeline được đánh dấu rõ là tương lai.
8. **Hướng dẫn chạy production local:** bỏ standalone output chưa có packaging để `next start` chạy đúng; không để command trong README phát cảnh báo cấu hình không tương thích.

## Việc cần hoàn thành tiếp

- Chủ dự án tạo OAuth apps; D2 kết nối rồi test đầy đủ Google và GitHub thật, callback/state replay/cancel, session fixation và lỗi provider. Không cần gửi secret qua chat.
- D2 kiểm chứng PostgreSQL thật và provisioning đồng thời, migration/restart/backup; pin toolchain trong CI.
- D1/D2 nối catalog và Studio vào game API, direct upload/quarantine/scanner/moderation, game delivery origin riêng theo roadmap đã duyệt.
- Trước public launch: rate limit, audit/monitoring, revoke-all/absolute session expiry, chính sách dữ liệu/xóa tài khoản, thông tin vận hành, CI/CD, kiểm thử đa trình duyệt và các gate P0–P5 còn lại.

Tham khảo kỹ thuật và callback cụ thể trong [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md). Đây là nền tảng account/UI đã chạy và kiểm thử local, chưa phải toàn bộ MVP production.
