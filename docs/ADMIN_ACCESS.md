# Cấp quyền ADMIN cho tài khoản hiện có

GAVIX đã dùng `user_roles` làm nguồn quyền; không nhận role từ frontend hay nhà cung cấp OAuth. Google, GitHub và email đăng nhập vào cùng tài khoản sẽ nhận cùng bộ quyền trong database.

## Thao tác trên Home Server

Chạy bằng tài khoản vận hành có quyền Docker trên đúng Home Server. Công cụ chỉ chọn container PostgreSQL mang cả hai label `com.docker.compose.project=gavix` và `com.docker.compose.service=postgres`, database `gavix`; dừng nếu không tìm thấy đúng một container. Không cần đọc hoặc truyền mật khẩu database.

Từ checkout chứa công cụ, xem trước bằng email chính xác của các tài khoản:

```sh
python3 scripts/grant_admin.py --email first@example.com --email second@example.com
```

Kiểm tra UUID, email, trạng thái, role hiện tại, số session và `needs_grant_before_run`. Mặc định chỉ preview, không ghi thay đổi. Sau khi đối chiếu đúng tài khoản:

```sh
python3 scripts/grant_admin.py --email first@example.com --email second@example.com --apply
```

Có thể copy riêng `scripts/grant_admin.py` vào `/opt/gavix` để chạy; công cụ chỉ cần Python 3 và Docker CLI. Không có secrets hay email admin cố định trong mã nguồn. `--project gavix-server-ci` chỉ dành cho stack CI cô lập.

## Hành vi

- Chỉ cấp cho tài khoản đã tồn tại, `ACTIVE`, email đã xác minh; không tạo user, xác minh email hộ hoặc mở lại tài khoản bị khóa.
- Batch 1–20 email được thực hiện trong một transaction. Thiếu hoặc không hợp lệ dù chỉ một tài khoản sẽ hủy cả batch.
- Thêm `ADMIN`, giữ nguyên các role, danh tính OAuth và dữ liệu hiện có.
- Với tài khoản vừa được cấp: tăng `auth_version`/`lock_version`, cập nhật `updated_at`, xóa session cũ. Người dùng đăng nhập lại để nhận quyền mới. Bộ lọc request cũng từ chối session có version hoặc role lỗi thời.
- Chạy lại với tài khoản đã là ADMIN không tăng version hay xóa session lần nữa. Khóa user theo thứ tự UUID để các lượt cấp đồng thời không cấp trùng.
- Lock timeout 5 giây, statement timeout 30 giây; lỗi database làm rollback. Nếu SSH mất kết nối lúc commit, chạy preview để xác định trạng thái trước khi thử lại.

Đây là công cụ vận hành qua SSH, không phải API tự nâng quyền. Không thêm migration dữ liệu riêng cho tài khoản production. Muốn thu hồi ADMIN, vận hành cần xóa đúng role, tăng `auth_version` và thu hồi session trong cùng transaction; công cụ này chỉ hỗ trợ cấp quyền.

## Kiểm tra sau khi cấp

Chạy lại lệnh preview bằng kết nối mới để xác nhận `roles` có `ADMIN` và `needs_grant_before_run=false`. Sau khi người dùng đăng nhập lại, `GET /api/v1/me` phải trả role `ADMIN`.

Các API hiện đã được bảo vệ bằng `ADMIN` hoặc `MODERATOR`:

- `GET /api/v1/admin/game-builds`, thao tác duyệt/thu hồi build.
- `GET /api/v1/admin/community/reports`, thao tác xử lý báo cáo.

Người chưa đăng nhập nhận 401; người chỉ có `USER` nhận 403. Các đường dẫn `/api/v1/admin/**` khác vẫn bị từ chối theo mặc định. ADMIN không tự bỏ qua kiểm tra CSRF, Origin hay các giới hạn nghiệp vụ/ownership. Chưa bổ sung trang quản trị frontend.

## Kiểm thử cô lập

```sh
GAVIX_ADMIN_INTEGRATION=1 python3 -B -m unittest discover -s scripts/tests -v
cd apps/backend
./mvnw --batch-mode --no-transfer-progress -Dtest=BackendApplicationTests test
```

Trên PowerShell, đặt `$env:GAVIX_ADMIN_INTEGRATION='1'` trước lệnh Python. Kiểm thử Python tạo container PostgreSQL 18.6 riêng, không mở network/port, dùng tmpfs và xóa đúng container đó khi xong. Kiểm thử backend dùng Testcontainers. Không chạy test lên database production hoặc database local dùng chung.

## Trang quản trị (slice 2026-11-13)

Sau đăng nhập bằng tài khoản ADMIN hiện có, mở `/vi/admin` hoặc `/en/admin`. Trang này quản lý quyền tài khoản, tìm kiếm và nhật ký. MODERATOR chỉ truy cập `/vi/moderation`, không có quyền sửa user. Bootstrap admin đầu tiên vẫn dùng script operator ở trên; không có API tự cấp quyền. Xem [chi tiết thay đổi](CHANGES_ADMIN_2026-11-13.md).
