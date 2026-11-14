# Studio local: cấu hình và nghiệm thu trước production

Ngày 13/11/2026. Bản local hiện dùng frontend http://127.0.0.1:3000, API http://127.0.0.1:8098, game host http://localhost:8091. Không trộn localhost/127.0.0.1 ở origin đăng nhập.

Kho Drive local đã được chủ tài khoản cấp quyền; refresh token và quyền owner-only của folder đã được kiểm tra qua Google API thật. Drive, scanner và HTML5 đều đã bật. Đây là trạng thái cấu hình, chưa thay thế nghiệm thu upload với tài khoản creator.

## Đã chuẩn bị

- Compose riêng: infra/compose/studio-local.yaml, project gavix-studio-local. Backend/scanner/gateway dùng image thật, không có login/storage mock.
- PostgreSQL đang có được giữ nguyên; sau merge main, API dùng database bản sao `gavix_studio_merge_20261113` trên cổng 55432. Bản trước `gavix_studio_local_20261113` vẫn giữ để phục hồi. `.local/studio-run/local.env` chỉ định tên bản sao; không đưa tên này vào production. Xem [bằng chứng chuyển dữ liệu và merge](CHANGES_MERGE_MAIN_2026-11-13.md).
- OAuth đăng nhập lấy từ .env, secrets chỉ tới container API. Frontend không nạp .env của backend.
- Scanner không có host port; gateway và API chỉ bind loopback. Gateway dùng volume game-assets chỉ đọc và kiểm quyền qua API.
- Không thay đổi hoặc triển khai cấu hình production trong bước này.

## 1. Đăng nhập local

Mở http://127.0.0.1:3000/vi/login và đăng nhập Google/GitHub thật. Nút enabled và redirect đúng không chứng minh callback/code exchange đã thành công.

Nếu provider báo redirect_uri_mismatch, đăng ký callback vào đúng OAuth client đang dùng trong .env:

- Google: http://127.0.0.1:3000/login/oauth2/code/google
- GitHub: http://127.0.0.1:3000/login/oauth2/code/github

Sau đăng nhập, cần hai tài khoản độc lập đã xác minh email: tác giả CREATOR và người duyệt MODERATOR/ADMIN. Chủ dự án xác nhận UUID từng tài khoản trước khi cấp role theo [Drive storage](DRIVE_STORAGE.md#tài-khoản-duyệt-và-tải-về). Không tự cấp quyền cho tài khoản có sẵn hoặc giả lập phiên đăng nhập. Tăng auth_version khi đổi role và đăng nhập lại.

## 2. Tạo OAuth client cho kho Drive

Luồng cấp quyền kho tách khỏi OAuth đăng nhập GAVIX. Chủ dự án đã chọn dùng chung Client ID/Secret của client Web hiện có; hai luồng vẫn có callback và token riêng. Dùng tài khoản Google dành riêng cho kho kiểm thử, không dùng file/folder production.

1. Mở [Google Cloud Console](https://console.cloud.google.com/), chọn hoặc tạo project cho kho GAVIX local.
2. Trong APIs & Services → Library, bật Google Drive API.
3. Cấu hình Google Auth Platform/OAuth consent: tên ứng dụng, email hỗ trợ và thông tin bắt buộc. Nếu ứng dụng External còn Testing, thêm email tài khoản kho vào Test users.
4. Trong Clients/Credentials, mở OAuth client Web đang dùng (hoặc tạo GAVIX Drive Local nếu muốn tách client). Thêm Authorized redirect URI: http://127.0.0.1:8765/oauth/callback. Giữ callback đăng nhập http://127.0.0.1:3000/login/oauth2/code/google và các callback môi trường khác đang dùng.
5. Cấu hình phạm vi drive.file. Script chỉ xin https://www.googleapis.com/auth/drive.file để tạo và quản lý file của ứng dụng; không yêu cầu toàn bộ Drive. [Google Drive scopes](https://developers.google.com/workspace/drive/api/guides/api-specific-auth).
6. Điền Client ID và Client Secret vào D:\GAVIX\.env.drive đã chuẩn bị, mỗi biến một dòng:

   ```dotenv
   GAVIX_DRIVE_CLIENT_ID=gia-tri-client-id
   GAVIX_DRIVE_CLIENT_SECRET=gia-tri-client-secret
   ```

   Nếu dùng chung client, điền cùng giá trị với GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET trong .env; vẫn giữ hai tên biến GAVIX_DRIVE_* cho cấu hình kho. Không gửi secret vào chat hoặc commit file.

7. Chạy tại D:\GAVIX với Node đã cài đúng phiên bản:

   ```powershell
   node --env-file=.env.drive scripts/setup-drive.mjs
   ```

8. Mở URL consent script in ra, đăng nhập tài khoản kho và cấp quyền. Script kiểm state/PKCE, tạo folder riêng tư, ghi refresh token và upload encryption key vào .local/drive-<timestamp>.env. Không gửi nội dung file đó vào chat.

Redirect URI cần khớp cấu hình client theo [Google OAuth web-server flow](https://developers.google.com/identity/protocols/oauth2/web-server). Script chờ tối đa 10 phút; khởi động lại nếu hết hạn. Consent và đăng nhập do chủ tài khoản thực hiện.

Nếu Google trả 403 access_denied ở bước cấp quyền Drive kèm thông báo chỉ người kiểm thử được phép truy cập: vào Audience → Test users và thêm đúng email tài khoản kho. Creator upload qua GAVIX không cần cấp quyền Drive hoặc thêm email vào Test users. Google login chỉ xin openid/email/profile thuộc ngoại lệ của chế độ Testing; xem [Google App Audience](https://support.google.com/cloud/answer/15549945?hl=en). Nếu login trả 400 redirect_uri_mismatch: thêm đúng callback 127.0.0.1:3000/login/oauth2/code/google vào chính client đang dùng, không thay callback Drive 8765. Callback cổng 8088 không thay thế callback cổng 3000. Không chuyển app sang Production chỉ để vượt lỗi test users.

## 3. Khởi động hạ tầng local

Các lệnh dưới đây dùng bản sao DB đã tạo cho phiên này. Nếu dùng máy khác, backup/restore thành DB riêng theo [MIGRATIONS.md](MIGRATIONS.md) trước; không chạy suite trên database chứa dữ liệu thật.

```powershell
docker compose --env-file .env --env-file .local/studio-run/local.env -f infra/compose/studio-local.yaml -p gavix-studio-local config --quiet
docker compose --env-file .env --env-file .local/studio-run/local.env -f infra/compose/studio-local.yaml -p gavix-studio-local up -d --build
docker compose --env-file .env --env-file .local/studio-run/local.env -f infra/compose/studio-local.yaml -p gavix-studio-local ps
```

Không chạy cùng lúc Java host khác ở cổng 8098. Frontend ở terminal riêng:

```powershell
$env:GAVIX_API_INTERNAL_URL='http://127.0.0.1:8098'
$env:GAVIX_GAME_ORIGIN='http://localhost:8091'
pnpm dev
```

Repo pin Node 24.18.0. Máy hiện tại đang dùng runtime Node 24.22.1 sẵn có cho Next dev; cần đồng bộ phiên bản đã pin trước nghiệm thu cuối. Không sửa pin để che thiếu runtime.

## 4. Bật upload sau khi có credentials

Đợi scanner healthy và definitions cập nhật thành công. Trong file .local/drive-<timestamp>.env vừa tạo, đổi GAVIX_DRIVE_ENABLED=true và GAVIX_DRIVE_SCAN_ENABLED=true. Dùng đúng file đó để recreate API:

```powershell
# Thay <timestamp> bằng tên file thật, không ghi đè .env hiện có.
docker compose --env-file .env --env-file .local/studio-run/local.env --env-file .local/drive-<timestamp>.env -f infra/compose/studio-local.yaml -p gavix-studio-local config --quiet
docker compose --env-file .env --env-file .local/studio-run/local.env --env-file .local/drive-<timestamp>.env -f infra/compose/studio-local.yaml -p gavix-studio-local up -d api
python scripts/check-studio-local.py
```

Luôn giữ cùng danh sách --env-file ở các lần up sau, nếu không Drive sẽ trở lại mặc định tắt. Doctor exit 1 khi thiếu điều kiện; configured=true chỉ xác nhận cấu hình/HTTP, không thay nghiệm thu thật. Không in docker compose config không có --quiet với secret.

## 5. Các ca phải hoàn tất trước production

Creator Studio hiện đi theo ba bước: nhập thông tin → chọn ZIP/phiên bản → theo dõi trạng thái. “Lưu để làm sau” là lựa chọn riêng khi chưa muốn tải file; mở lại ở “Tiếp tục game đã lưu”. Không cần tạo draft trước mỗi upload. Bước chọn file có nút quay lại sửa metadata và giữ file/phiên bản nếu vẫn là cùng game/nền tảng. Các nhãn và kiểm chứng UI mới nằm trong [change log UX](CHANGES_STUDIO_UX_2026-11-13.md).

| Ca nghiệm thu | Kết quả cần thấy |
|---|---|
| Login/logout thật | Phiên đúng tài khoản; logout thu hồi; không còn cookie sử dụng được |
| Quyền | Guest 401, USER không có CREATOR bị từ chối, creator khác không sửa/đọc release riêng |
| Draft | Lưu/sửa/tải lại; nhiều thể loại; If-Match cũ không ghi đè |
| Upload Rubik | Tạo session thật, PUT bytes lên Drive, hoàn tất, size/hash khớp; file và folder private trước duyệt |
| Retry/resume | Retry không tạo trùng, resume đúng file; cancel không đưa game ra catalog |
| Scanner | Game hợp lệ qua quét; EICAR bị từ chối; scanner lỗi không chuyển sạch |
| HTML5 ingestion | Giữ nguyên tên HTML duy nhất, kể cả trong thư mục con; ưu tiên index.html gốc khi có; từ chối trường hợp thiếu hoặc nhiều HTML không rõ entry; chặn traversal/symlink/ZIP quá giới hạn; hash của file gốc giải nén khớp |
| Review | Creator không tự duyệt; moderator khác xem artifact cách ly rồi quyết định |
| Phát hành local | Chỉ bản đã duyệt và sẵn sàng mới vào catalog; chơi trên host riêng, không có cookie platform |
| Thu hồi | Catalog và request asset mới bị chặn sau gỡ/suspend; dừng API thì gateway từ chối |
| Browser | Desktop/mobile, console/network, điều khiển Rubik; khối Rubik mobile hiện còn bị cắt hai mép |
| Khôi phục | Restore DB vào DB riêng và assets vào volume riêng, so hash; backup key upload |

Phát hành trong luồng Drive tạo link public anyone:reader. Bước này cần chủ dự án cho phép rõ cho artifact test; không suy yêu cầu chuẩn bị local thành quyền công khai game hoặc triển khai production. Không bỏ scan/moderation để vượt bước test.

Cập nhật 13/11: creator đã upload Rubik qua UI thật, scan/HTML5 hoàn tất và trạng thái `AWAITING_REVIEW`, `html_ready=true`; size/hash Drive và toàn bộ assets giải nén khớp ZIP, file owner-only, catalog/gateway chưa cho truy cập công khai. Quy tắc tên HTML mới được kiểm bằng Java extractor thật và Chrome desktop/mobile với `release-build/rubik game.html`; không sửa tên trong ZIP của creator. Xem [bằng chứng và giới hạn](CHANGES_HTML_ENTRY_2026-11-13.md). Review bằng moderator độc lập, phát hành/thu hồi và khôi phục live vẫn chưa hoàn tất.

## 6. Điều kiện chuyển sang production

Chỉ chuẩn bị release sau khi các ca live còn thiếu được ghi bằng chứng. PR/review và CI phải chạy trên đúng commit. Chưa tự push/deploy.

Manifest infra/compose/compose.production.yaml hiện chưa tích hợp Drive/scanner/game-gateway. Cần bổ sung cấu hình production riêng sau nghiệm thu local: game domain HTTPS tách biệt, volume/quota, OAuth kho production riêng, signatures updater, backup/restore và kế hoạch rollback. Kế hoạch Home Server/worker cũng phải chấp nhận dịch vụ bổ sung; không mang nguyên Compose local hoặc secret local lên server.

Máy Docker hiện có khoảng 3,83 GiB RAM; scanner quan sát khoảng 1 GiB, còn ngân sách tối đa cấu hình scanner/updater/API lớn hơn. Cần xác minh tải và ngân sách bộ nhớ trên máy đích; không lấy một game nhỏ làm bằng chứng về tải production.
