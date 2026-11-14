# Game tải về — Google Drive beta

Owner: D2 storage/API, D1 Studio/catalog, D3 scanner/CI. Yêu cầu ngày 12/11/2026: ưu tiên Drive, hoãn R2. Tài liệu này thay lựa chọn storage trong baseline cho **bản ZIP tải về**; không mở chơi HTML5 trên platform origin.

## Quyết định triển khai

- Kho tập trung: tài khoản Google riêng của GAVIX, My Drive, folder riêng tư do ứng dụng tạo với scope `drive.file`. Luồng cấp quyền/token lưu trữ tách khỏi đăng nhập người chơi. Có thể dùng cùng OAuth Web client ID/secret khi chủ dự án chọn dùng chung; vẫn cần callback và consent Drive riêng. Không dùng service account sở hữu My Drive hoặc xin quyền toàn bộ Drive.
- Backend tạo resumable upload session cho đúng file/metadata/quota. Trình duyệt chỉ nhận URL phiên upload của file đó, không nhận access/refresh token. Upload từng chunk trực tiếp tới Google; dữ liệu game không đi qua Next.js/Spring khi upload hoặc tải công khai.
- Request khởi tạo phiên Drive phải có Origin lấy từ GAVIX_PUBLIC_ORIGIN đã xác minh. Thiếu header này khiến phản hồi upload cuối không có CORS dù bytes đã tới Drive; phiên cũ không được sửa bằng cách restart backend, cần tạo phiên mới. Đã kiểm chứng PUT cuối, Range và resume trong browser local; xem [bằng chứng local](CHANGES_STUDIO_LOCAL_2026-11-13.md).
- ZIP mặc định tối đa 100 MiB, 1 GiB/người, 10 GiB toàn ứng dụng, tối đa 2 upload đang mở/người. Đây là giới hạn beta theo khả năng quét, không phải giới hạn Drive; tăng giới hạn phải điều chỉnh scanner và kiểm chứng lại.
- Mỗi game có UUID, mỗi phiên bản là file riêng và snapshot metadata riêng. Chỉ tài khoản ACTIVE, email verified và có role CREATOR/ADMIN được upload. Role lấy từ session/DB, không lấy từ body.
- Trạng thái: CREATING → UPLOADING → QUEUED → SCANNING → AWAITING_REVIEW → PUBLISHING → PUBLISHED. Malware/sai hash/từ chối/thu hồi/expired chuyển DELETE_PENDING kèm reason, rồi DELETED sau cleanup. Lỗi dịch vụ giữ trạng thái và retry, không được coi là sạch. REJECTED là giá trị dự phòng của contract; worker hiện dọn file bị từ chối ngay.
- Worker truyền file riêng tư sang ClamAV INSTREAM trên network nội bộ, kiểm SHA-256/kích thước/ZIP signature và đối chiếu metadata Drive trước/sau. Không chạy hoặc giải nén game bằng ứng dụng. ClamAV phải bật cảnh báo archive vượt giới hạn/encrypted để fail closed.
- ADMIN/MODERATOR duyệt phiên bản đã quét; không duyệt file của chính mình. Chỉ sau approval mới tạo quyền `anyone:reader`, không quyền sửa; file đang upload và folder luôn private. Public catalog/nút tải chỉ cung cấp bản PUBLISHED của chủ tài khoản còn ACTIVE.
- Publish/withdraw là thao tác có trạng thái bền vững để worker tiếp tục sau crash. Link Drive đã phát hành là link công khai có thể chia sẻ, không DRM hoặc link hết hạn. Gỡ trên web không thu hồi các bản đã tải; bản beta xóa file Drive để thu hồi link, không giữ binary archive riêng. Nếu Drive lỗi, catalog đã ẩn nhưng link cũ có thể còn hoạt động đến khi cleanup thành công.
- Drive owner vẫn có thể sửa file ngoài GAVIX: kiểm lại hash/kích thước khi cấp link; bản bị thay đổi phải bị thu hồi. Đây không phải object lock. Không chỉnh tay folder/file hoặc quyền trong Drive.
- Session URI là bearer capability và có thể sống một tuần: lưu mã hóa ở DB, không log/localStorage. Hủy upload không đồng nghĩa Google đã hủy session; giữ reservation và cleanup ít nhất 8 ngày để xử lý upload đến muộn. Không giảm quota chỉ vì chưa thấy file hoàn tất trên Google.

## Phạm vi nghiệm thu

Drive thật chưa được cấu hình. Triển khai phải có tests HTTP/DB riêng cho refresh token, resumable URL, owner/role/CSRF, quota, checksum, scan failure, publish/revoke và cleanup. Tests dùng fake Drive/ClamAV không phải chứng nhận đã đăng nhập hoặc quét bằng dịch vụ thật. Cần nghiệm thu CORS/resume, folder private, ClamAV signatures và tải thực tế sau khi chủ dự án cấu hình OAuth.

## Nguồn

- [Drive resumable uploads](https://developers.google.com/workspace/drive/api/guides/manage-uploads)
- [Drive API scopes](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)
- [Drive files metadata](https://developers.google.com/workspace/drive/api/reference/rest/v3/files)
- [ClamAV scanning](https://docs.clamav.net/manual/Usage/Scanning.html)

## Kết nối lần đầu — chưa thực hiện trên tài khoản thật

1. Tạo tài khoản Google riêng cho kho GAVIX. Không dùng folder có sẵn đang chia sẻ; không cấp editor hoặc chia sẻ cả folder. Dung lượng tổng beta 10 GiB cần nằm trong dung lượng Drive còn trống.
2. Trong Google Cloud Console: bật Google Drive API trong project của client, cấu hình OAuth consent. Dùng **OAuth client loại Web application**: có thể tạo client riêng hoặc dùng lại client đăng nhập theo lựa chọn chủ dự án. Thêm redirect URI chính xác `http://127.0.0.1:8765/oauth/callback`, giữ các callback login đã có. Thêm tài khoản kho vào test users nếu consent còn Testing. Script xin scope `https://www.googleapis.com/auth/drive.file`. Khi dùng chung, chép cùng giá trị Client ID/Secret sang hai biến `GAVIX_DRIVE_CLIENT_ID/SECRET`; không dùng token đăng nhập để thay refresh token Drive.
3. Ở máy quản trị, tạo file `.env.drive` (đã gitignore) chỉ có `GAVIX_DRIVE_CLIENT_ID=...` và `GAVIX_DRIVE_CLIENT_SECRET=...`. Không gửi secret vào chat hoặc ghi trong issue/PR. Chạy từ root repository:

   ```powershell
   node --env-file=.env.drive scripts/setup-drive.mjs
   ```

4. Mở URL consent được in, đăng nhập tài khoản kho, chấp thuận quyền. Script kiểm state + PKCE, chỉ lắng nghe loopback 10 phút, tạo một folder private và ghi refresh token + khóa AES-256 vào `.local/drive-<timestamp>.env`. Không in token. File đầu ra không ghi đè config cũ. Trên Windows chỉ owner/máy quản trị được đọc file; kiểm ACL thực tế, không dựa vào mode POSIX của Node.
5. Lưu riêng các biến đó trong secret manager/environment của backend và backup khóa upload cùng DB. Spring Boot **không tự đọc `.env`**. Không đưa biến `GAVIX_DRIVE_*` vào `NEXT_PUBLIC_*`, frontend image/build args hoặc log. Không chạy `docker compose config` không có `--quiet` với secret thật vì nó có thể in giá trị.
6. Cấu hình ClamAV ở bước sau; đặt `GAVIX_DRIVE_ENABLED=true`, `GAVIX_DRIVE_SCAN_ENABLED=true` sau khi môi trường riêng sẵn sàng. Provider login vẫn cần OAuth Google/GitHub riêng để người dùng đăng nhập. Không thêm bypass login.

External OAuth consent ở chế độ Testing có thể cấp refresh token hết hạn sau 7 ngày với scope Drive. Chuyển cấu hình consent phù hợp trước khi vận hành lâu dài và kiểm yêu cầu verification của Google cho project; không hứa token tồn tại vĩnh viễn. [Google OAuth refresh-token expiration](https://developers.google.com/identity/protocols/oauth2#expiration).

## Scanner và vận hành

Overlay tùy chọn, không cần R2/S3 fixture:

```powershell
docker compose --env-file .env --env-file .local/drive-<timestamp>.env -f infra/compose/dev.yaml -f infra/compose/stack.yaml -f infra/compose/drive.yaml config --quiet
docker compose --env-file .env --env-file .local/drive-<timestamp>.env -f infra/compose/dev.yaml -f infra/compose/stack.yaml -f infra/compose/drive.yaml up --build -d
```

Đây là stack local qua `http://127.0.0.1:8088`, không phải production TLS. Updater `freshclam` có egress, scanner chỉ nối mạng Docker internal với API, không publish cổng 3310. Scanner có thể restart trong lần đầu chờ tải signatures; phải đợi health xanh rồi mới bật scan. Kiểm database signatures đang được cập nhật hàng ngày. Updater/scanner giữ log giới hạn và không ghi tên file do người dùng cung cấp; job log chỉ ID/state/error code. Chưa có tự động đo tuổi signatures trong ứng dụng, D3 phải giám sát updater trước go-live.

Giới hạn scanner: 100 MiB/file, tổng giải nén 200 MiB, 2.000 file, 12 lớp nén, 120 giây engine/180 giây job. Archive mã hóa/vượt giới hạn hoặc scanner trả lỗi không được duyệt. ClamAV xử lý untrusted ZIP trong container read-only, tmpfs 256 MiB, 2 CPU/4 GiB RAM; API chỉ stream tối đa 100 MiB, không giải nén/chạy game. Để chạy cùng API/DB cần máy đủ RAM (ngân sách scanner đáng kể với VPS nhỏ); có thể chạy scanner trên host riêng qua mạng private. Không mở TCP ClamAV ra Internet.

Worker polling 15 giây, mỗi instance một file/lượt; DB lease 10 phút, retry 30–3.600 giây. Upload hết hạn sau 1 giờ theo GAVIX; capability phía Google có thể sống 1 tuần. Quota vẫn giữ tới ngày 8 và file ID tiếp tục được dọn mỗi giờ để chống upload đến muộn. Upload request lỗi sau khi tạo phiên vẫn có thể xuất hiện trong danh sách; làm mới và resume đúng file, không lặp tạo bản mới liên tục. Resumable URI chỉ ở RAM frontend, DB mã hóa AES-GCM theo release ID; không log/localStorage. `GAVIX_DRIVE_JOBS_ENABLED=false` chỉ dùng khi bảo trì có chủ đích: nó cũng dừng thu hồi/xóa.

Theo dõi `game_release_job_failed`, số job chờ quá hạn, DELETE_PENDING có reason lỗi Drive, dung lượng tổng, refresh token bị thu hồi, freshness signatures. Khi Rotate upload-key, các upload đang mở dùng khóa cũ không resume được; hủy phiên cũ trước khi đổi, tiếp tục cleanup bằng storage key. Google OAuth access token chỉ cache RAM backend; refresh token nằm ở cấu hình. Khi đổi refresh token/client, restart API.

## Tài khoản, duyệt và tải về

- Beta: quản trị viên cấp `CREATOR` cho user đã xác minh trong `user_roles`, tăng `users.auth_version` trong cùng transaction để invalidation session cũ. Chỉ thực hiện với UUID tài khoản đã được chủ dự án chấp thuận, không seed mặc định. Người dùng đăng nhập lại. `MODERATOR`/`ADMIN` cấp tương tự, không để frontend tự yêu cầu role.
- `/vi/studio` hoặc `/en/studio`: metadata + ZIP; chunk 8 MiB đi Google, tiến độ tính từ Range được Google xác nhận. Dừng/chọn lại đúng hash để resume; sau transfer backend đối chiếu SHA-256/kích thước/quyền rồi đưa vào hàng quét. Có metadata phiên bản mới trên cùng game; mỗi versionLabel duy nhất.
- `/vi/moderation` hoặc `/en/moderation`: chỉ MODERATOR/ADMIN, không duyệt game của mình. UI hiện metadata/checksum. **Duyệt nội dung binary vẫn là tác vụ thủ công của nhóm:** người vận hành dùng tài khoản Drive kho để kiểm tra file có tên `<release-id>.zip` trong môi trường kiểm thử cách ly. Không mở link private cho khách, không thực thi file trên máy production; scanner sạch không chứng minh nội dung có quyền phân phối. Chưa có trang preview/chạy file cho moderator.
- Sau approval, worker mới cấp `anyone:reader`; cửa hàng có nút tải mở trang Drive chính thức. Người tải có thể gặp trang xác nhận/đăng nhập hoặc quota do Google quyết định. Không giả direct-download bypass, không dùng Drive làm CDN/host HTML5, không chuyển tải file tải về qua VPS.
- File bị thay đổi sau duyệt: backend kiểm checksum/kích thước mỗi lần cấp link và đưa vào cleanup nếu sai. Việc người đã giữ link truy cập trực tiếp vẫn nằm ngoài kiểm soát GAVIX. Tài khoản kho là trusted operator; không sửa file thủ công. Phiên bản cũ có thể vẫn public qua link đã biết cho đến khi owner thu hồi riêng.
- Owner hủy/thu hồi tại Studio; moderator có DELETE API theo release ID. Catalog ẩn ngay, binary xóa bất đồng bộ. Khi user bị suspend, catalog ẩn ngay và worker đưa bản đã phát hành vào cleanup. Không triển khai payment, launcher, executable chạy trên VPS hoặc WebGL player trong slice này.

## API và migration

Nguồn chuẩn [OpenAPI](../packages/api-contract/openapi.yaml), types generate bằng `pnpm contracts:generate`.

| Route (base `/api/v1`) | Quyền / hành vi |
|---|---|
| GET `/storage/config` | Public, flags/limits, không secret |
| GET/POST `/creator/game-builds` | Own paginated list / create session (verified CREATOR/ADMIN) |
| GET `/creator/game-builds/{id}/upload-session` | Owner + creator, URI no-store, session chưa hết hạn |
| POST `/creator/game-builds/{id}/complete` | Owner + creator, verify file rồi queue scan |
| DELETE `/creator/game-builds/{id}` | Owner, hide + queue delete |
| GET `/games?q=&category=&type=&page=` | Public, current published only, 20/trang; browser filter không trả native builds |
| GET `/games/{id}/download` | Public, recheck metadata, 302 sang Drive |
| GET `/admin/game-builds` | ADMIN/MODERATOR, pending review |
| POST `/admin/game-builds/{id}/review` | ADMIN/MODERATOR, `{approve: true/false}`, no self-review |
| DELETE `/admin/game-builds/{id}` | ADMIN/MODERATOR thu hồi |

Mutation dùng session cookie, Origin + CSRF như account API. Không nhận ownerId/role/storageKey từ browser. `clientRequestId` UUID để retry đúng request; metadata bất biến, khác request cùng key trả 409. Version trùng/limit trả 409; validation 422; thiếu role/CSRF 403; truy cập release người khác 404; provider/scanner lỗi 503. Link download không bảo vệ bằng tài khoản sau khi được chia sẻ.

Migration mới `V202611130001__drive_game_releases.sql` ở `db/upgrade`: `games` + `game_releases`, current pointer có composite FK, quota reservation, trạng thái/review/lease/session mã hóa. Cả DB mới và legacy-ui đi qua upgrade hiện có; không sửa checksum initializer. Trước migrate DB dùng chung phải backup. Rollback ứng dụng: tắt upload/duyệt, chờ cleanup cần thiết, rồi disable Drive và revert code; giữ tables/migration, không down-migrate/drop dữ liệu. Disable feature **không tự thu hồi** link đã public; cần xử lý withdrawal trước hoặc thao tác Drive có chủ đích.

## Kiểm chứng và bàn giao

Unit/protocol fixtures: OAuth refresh request, token không ra browser, URL allowlist, private session, public permission chỉ sau explicit publish, AES-GCM binding, ClamAV INSTREAM/hash/malware/unknown verdict. PostgreSQL tests: migration, CSRF/role/ownership, quota race, idempotency, pipeline scan/review/download, cancel lúc publish, expired/late cleanup, retry sau crash. Frontend: validation URL/Range/hash/resume, lint/typecheck/build; UI desktop/mobile và CI ghi ở [change log Drive](CHANGES_DRIVE_2026-11-12.md).

**Chưa có OAuth Drive thật nên các mục sau vẫn là gate trước production:** consent/refresh thật, direct-upload CORS (đặc biệt Location/Range headers và 308), resume sau ngắt mạng, Google từ chối tổng Content-Range khác X-Upload-Content-Length đã khai báo (không mặc định xem quota reservation là hard cap vật lý phía Drive), file/folder không public trước duyệt, signatures ClamAV thật và ZIP EICAR/encrypted/zip-bomb, tải build sạch qua Google, revoke link sau cleanup, backup/restore DB + encryption key. Không coi mocked HTTP/clamd là live Drive hay antivirus certification.

HTML5 dùng cùng ZIP/scan/review nhưng có bước giải nén/gateway riêng; xem [HTML5_COMMUNITY_SETUP.md](HTML5_COMMUNITY_SETUP.md). Version migration Drive được phân bổ lại sau khi account 005 vào main; không merge lại PR #7 cũ.
