# GAVIX — Account-first UI implementation

Ngày 12/11/2026. Người dùng cho phép triển khai UI theo các ảnh Steam, dùng logo GAVIX cung cấp và ưu tiên tài khoản Google/GitHub. Người dùng xác nhận chưa có OAuth apps, yêu cầu chuẩn bị cấu hình để kết nối sau.

## Phạm vi lần triển khai này

- Next.js storefront: navigation hai tầng, tìm kiếm/thể loại, trạng thái catalog trống trung thực, thư viện, giới thiệu và Creator Studio chuẩn bị game.
- Login Google/GitHub; tài khoản, hồ sơ, ngôn ngữ, phương thức đăng nhập và đăng xuất. Chưa có mật khẩu local.
- Spring Boot làm chủ danh tính/session; PostgreSQL schema qua Flyway. Profile local dùng H2 tương thích cú pháp PostgreSQL để chạy trên máy chưa bật Docker; không coi H2 test là bằng chứng PostgreSQL production đã đạt.
- OAuth Authorization Code + PKCE, state/nonce do Spring Security quản lý, provider token không gửi xuống frontend. Google dùng OIDC. GitHub chỉ xin read:user và user:email, không xin repo.
- Danh tính khóa theo provider + subject, không tự gộp tài khoản bằng email. Liên kết nhiều provider vào một tài khoản là công việc tiếp theo, không có nút liên kết giả.
- Studio cho chuẩn bị metadata, chọn ZIP và xem trước trang game; pipeline lưu trữ/quét/phát hành chưa thực hiện. Không chạy ZIP chưa kiểm duyệt và không hiển thị game giả trong catalog.
- Không push hoặc deploy thay đổi này khi chưa được yêu cầu rõ cho lượt implementation.

## Điều chỉnh baseline

Yêu cầu mới supersede việc hoãn OAuth trong PRODUCT và ADR-003. Giữ server session, CSRF, same-origin API. Java bytecode target 17; Maven Wrapper trong môi trường hiện tại dùng JDK 21.0.11 đã có sẵn. Không cài JDK hệ thống mới.

API của slice: GET /api/v1/auth/providers, GET /api/v1/auth/csrf, POST /api/v1/auth/oauth/{provider}, GET /api/v1/auth/session, DELETE /api/v1/auth/session, GET/PATCH /api/v1/me, GET /api/v1/me/connections. OAuth callback mặc định /login/oauth2/code/{provider}; URI công khai lấy từ cấu hình tin cậy.

OAuth providers chưa được cấu hình trả enabled=false; start provider trả503 PROVIDER_NOT_CONFIGURED, không giả đăng nhập. Redirect sau đăng nhập chỉ nhận đường dẫn nội bộ vi/en thuộc allowlist. Profile mutation cần CSRF và If-Match; role/identity/email không sửa qua form profile.

## Acceptance

1. Giao diện desktop/mobile có logo thật, đúng hướng xanh đậm và navigation của tham chiếu; không có số game/review/user giả.
2. Các menu, tìm kiếm, chuyển ngôn ngữ, trang tài khoản và các bước Studio hoạt động; lỗi backend/OAuth có thông báo rõ.
3. Provider chưa cấu hình không tạo session đăng nhập; API private từ chối guest, CSRF/state/ownership có test âm.
4. Test OAuth boundary và session persistence/logout/profile; live-provider callback, consent và session fixation E2E là gate sau khi có credentials. Không tuyên bố đã login Google/GitHub thật bằng mock principal.
5. Build/typecheck/unit/backend tests và browser inspection được ghi bằng chứng; mọi giới hạn còn lại được ghi trong báo cáo bàn giao.

## Nguồn

[Steam About](https://store.steampowered.com/about/) và [Steam Store](https://store.steampowered.com/) dùng tham khảo bố cục cùng ảnh người dùng, không chứng minh kiến trúc backend nội bộ của Steam. Không dùng artwork hay thống kê của Steam làm dữ liệu GAVIX.

[Spring OAuth login](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html), [CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html), [Google OIDC](https://developers.google.com/identity/openid-connect/openid-connect), [GitHub OAuth](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps) là nguồn cấu hình. Các cặp client credential sẽ được đặt ở biến môi trường, không commit.
