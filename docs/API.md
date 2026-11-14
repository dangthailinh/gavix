# GAVIX — API contracts v1

Studio draft và nhiều thể loại đã có API riêng theo [STUDIO_DRAFT_API.md](STUDIO_DRAFT_API.md), nguồn contract là OpenAPI hiện tại. Phần bảng game bên dưới giữ làm baseline thiết kế; không dùng để suy rằng mọi endpoint đã tồn tại.

Phần account đã hợp nhất trong `apps/backend`. Nguồn contract hiện thực duy nhất là [OpenAPI](../packages/api-contract/openapi.yaml); types FE được generate và CI kiểm drift. Xem [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md) cho endpoint/config và [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md) cho compatibility. Password/Drive/HTML5 tắt mặc định; contract hiện thực được mô tả ngay dưới. Phần baseline đánh số còn là đích thiết kế. D2 owner contract, D1 review UI và D3 review test/gate.

## Contract hiện thực bổ sung

OpenAPI 0.5 có Studio draft, nhiều thể loại, Drive, GET /games/{id}, /play-access/{id}, /me/library, /me/games/{id}, /games/{id}/reviews|comments|ratings, /me/following, /community/reports và /admin/community/reports. Xem [HTML5/community](HTML5_COMMUNITY_SETUP.md). Các ví dụ baseline/R2 bên dưới chưa phải contract hiện thực. Không viết adapter FE theo ví dụ baseline khi OpenAPI chưa có route đó.

## 1. Quy ước chung

Base `/api/v1`; HTTPS; JSON UTF-8; camelCase; UUID dưới dạng string; thời gian ISO8601 UTC; enum UPPER_SNAKE. ID/path opaque, client không đoán object key hay hostname. Không dùng client-generated `ownerId` để phân quyền.

**Quyền:** PUBLIC = khách; USER = đăng nhập; VERIFIED = USER email verified; CREATOR = VERIFIED có role CREATOR; OWNER = creator sở hữu game/resource; MOD = MODERATOR hoặc ADMIN + MFA perimeter; ADMIN = ADMIN + MFA perimeter. USER bị SUSPENDED không được mutation. GET resource private của người khác trả 404; thiếu login 401; role thiếu403.

Session cookie + CSRF: GET `/auth/csrf` trả token và header name; request unsafe gửi `X-CSRF-TOKEN`. Session là HttpOnly; token CSRF không phải token đăng nhập. Không bearer JWT/localStorage cho platform. Auth response no-store, login đổi session ID, logout vô hiệu hóa session.

List: query `limit` default20/max50, `cursor` opaque base64url được validate và gắn filter/sort; `Page<T> = {items:T[],nextCursor:string|null}`. Không total count mặc định. Cursor không hợp lệ400; cursor sai filter400. Mutable search được best-effort như DATABASE.

PATCH dùng JSON merge semantics có quy định theo field: omitted giữ nguyên; null chỉ được với field nullable; arrays thay toàn bộ. Resource mutable trả `ETag: "<lockVersion>"`; PATCH/submit/publish yêu cầu `If-Match`; thiếu428, stale412. Payload có field ngoài schema bị400.

Mutation tạo upload/version/release/game và publish/withdraw/decision/report dùng `Idempotency-Key` UUID, scope actor+method+route 24h. Cùng key/cùng body trả kết quả cũ hoặc current operation; khác body409. Lần đang xử lý trả202 kèm location; unique DB constraints vẫn bảo vệ sau TTL. GET/PUT/DELETE idempotent không cần key trừ endpoint ghi chú.

## 2. Error contract

`Content-Type: application/problem+json` theo Problem Details, bổ sung code ổn định cho i18n:

```json
{
  "type": "urn:gavix:problem:upload-limit-exceeded",
  "title": "Upload limit exceeded",
  "status": 413,
  "code": "UPLOAD_LIMIT_EXCEEDED",
  "detail": "File exceeds the allowed size.",
  "instance": "/api/v1/uploads",
  "requestId": "c014d4c4-4553-4c80-b459-8417f84fb379",
  "errors": [{"field": "sizeBytes", "code": "MAX_BYTES", "params": {"max": 104857600}}]
}
```

FE dịch theo `code` và `params`, không parse `detail`. Không trả stack trace, SQL, object credentials hoặc signature URL trong lỗi/log. Status: 400 sai syntax/schema; 401 chưa đăng nhập; 403 cấm; 404 không tồn tại/không thấy; 409 state conflict/quota concurrency; 410 release đã gỡ khi public; 413 quá lớn; 415 MIME không hỗ trợ; 422 nội dung không hợp lệ; 428 thiếu If-Match; 412 stale; 429 rate limit + Retry-After; 503 phụ thuộc tạm lỗi + Retry-After. API timeout không đồng nghĩa tác vụ thất bại: đọc operation/upload status.

## 3. DTO tối thiểu

Ký hiệu `?` là field tùy chọn khi input; output nullable luôn khai báo rõ. Mọi input có maxLength/maxItems trong OpenAPI.

| Schema | Fields |
|---|---|
| `UserPrivate` | id, email, emailVerified: boolean, handle, displayName, bio, preferredLocale: vi/en, roles: string[], status |
| `CreatorPublic` | id, handle, displayName, bio, followerCount; không email/role nội bộ hoặc trạng thái follow của người đang xem |
| `GameCard` | id, slug, title, summary, localeUsed, coverUrl: null/string, creator: CreatorPublic, tags: Tag[], ratingAverage: null/number, ratingCount, currentReleaseId, publishedAt |
| `GameDetail` | GameCard + descriptionMarkdown, screenshots: string[], aiDisclosure, gameLanguages: string[], supportedInputs: string[], currentVersionLabel, changelog; quyền xem public tách khỏi draft |
| `GameDraft` | id, slug, defaultLocale, translations:{vi?: Translation, en?: Translation}, tagIds: string[], aiDisclosure, gameLanguages: string[], supportedInputs: string[], coverAssetId: null/UUID, screenshotAssetIds: UUID[], status, lockVersion |
| `Translation` | title: string1..120, summary: string0..280, descriptionMarkdown: string0..20000 |
| `Version` | id, gameId, label, changelog, artifactType: HTML5_ZIP, processingState, sourceBytes: null/integer, expandedBytes: null/integer, fileCount: null/integer, failureCode: null/string, createdAt |
| `Release` | id, gameId, versionId, state, metadataSnapshot: GameDraftSnapshot, snapshotHash, distributionState, generation, createdAt, submittedAt: null/time, publishedAt: null/time, rejectionReason: null/string, lockVersion |
| `UploadStatus` | id, targetType: GAME_VERSION/MEDIA, targetId, state, processingState, bytesExpected, bytesObserved: null/integer, expiresAt, failureCode: null/string; không URL ký ở status |
| `MediaAsset` | id, kind: COVER/SCREENSHOT, state, url: null/string, width: null/int, height: null/int, failureCode: null/string |
| `Review` | id, gameId, author:{id, handle, displayName}, rating: int1..5, body: string0..4000, createdAt, updatedAt, lockVersion |
| `Comment` | id, gameId, author:{id, handle, displayName}, body: string1..2000, createdAt, updatedAt, lockVersion |
| `LibraryEntry` | gameId, availability: AVAILABLE/UNAVAILABLE, game: GameCard/null, addedAt; khi moderation cần ẩn title/ảnh trả null |
| `Report` | id, target:{type: GAME/RELEASE/REVIEW/COMMENT/USER, id}, reason: enum, details, status, createdAt; không lộ reporter ở owner DTO |
| `Operation` | id, kind: PUBLISH/WITHDRAW/SUSPEND/ARCHIVE/MEDIA_DELETE, state: PENDING/RUNNING/SUCCEEDED/FAILED, resourceId, errorCode: null/string, requestedAt, completedAt: null/time |
| `UploadPolicy` | policyVersion, maxZipBytes, maxExpandedBytes, maxFileCount, mediaMaxBytes, allowedMediaTypes: string[], allowedGameExtensions: string[], usedBytes, reservedBytes, limitBytes, remainingDailyUploads |
| `Tag` | id: UUID, slug: string, kind: GENRE/TAG, label: string theo locale |
| `GameDraftSnapshot` | schemaVersion: int, translations, defaultLocale, tagIds, aiDisclosure, gameLanguages, supportedInputs, coverAssetId, screenshotAssetIds; không có status/lockVersion mutable |
| `ScanSummary` | verdict: CLEAN/MALICIOUS/INVALID/ERROR, sourceSha256, manifestSha256: null/string, scannerVersion, definitionsUpdatedAt, policyVersion, fileCount, expandedBytes, reasonCodes: string[]; không object key hoặc credential |
| `ModerationDecision` | id, actor:{id, handle}, action, reason, snapshotHash: null/string, createdAt |
| `AuditEvent` | id, actorId: null/UUID, action, targetType, targetId, outcome, requestId, createdAt, metadata: object whitelist không PII/secret |

Giới hạn chung: slug 3–80 ký tự lowercase alphanumeric và dấu gạch ngang, cấm slug reserved; version label 1–40 ký tự chữ/số/dấu chấm/gạch dưới/gạch ngang, không dùng chuỗi label để so thứ tự release. `supportedInputs` là tập con không trùng của KEYBOARD_MOUSE/TOUCH/GAMEPAD; `gameLanguages` tối đa 10 mã BCP47 đã validate; tagIds tối đa 10 unique; screenshotAssetIds tối đa 6 unique. Giới hạn cụ thể trong OpenAPI phải khớp policy backend, không chỉ HTML form.

Public DTO không phụ thuộc session người đang xem, kể cả khi có cookie gửi kèm. Trạng thái follow/library/my-review lấy qua endpoint cá nhân no-store; D1 suy ra nút sửa từ author.id và `/me`, backend vẫn kiểm quyền độc lập. Không đưa `isFollowed` hoặc `canEdit` cá nhân vào response public được shared-cache.

## 4. Authentication và profile

| Method/path | Quyền | Input | Thành công | Lỗi đặc thù |
|---|---|---|---|---|
| GET `/auth/csrf` | PUBLIC | — | 200 `{token,headerName}` | 503 |
| POST `/auth/registrations` | PUBLIC + CSRF | `{email,password,handle,locale}` | 202 `{messageCode:"CHECK_EMAIL"}` kể cả email đã có | 422 password/handle, 429 |
| POST `/auth/email-verifications` | PUBLIC + CSRF | `{token}` | 204 | 422 TOKEN_INVALID_OR_EXPIRED |
| POST `/auth/verification-requests` | USER | — | 202 `{messageCode:"CHECK_EMAIL"}` | 429 |
| POST `/auth/sessions` | PUBLIC + CSRF | `{email,password}` | 200 UserPrivate + cookie | 401 INVALID_CREDENTIALS, 429 |
| DELETE `/auth/session` | USER | — | 204, xóa cookie | 401 |
| POST `/auth/password-reset-requests` | PUBLIC + CSRF | `{email,locale}` | 202 `{messageCode:"CHECK_EMAIL"}` luôn generic | 429 |
| POST `/auth/password-resets` | PUBLIC + CSRF | `{token,newPassword}` | 204, revoke mọi session | 422 TOKEN_INVALID_OR_EXPIRED |
| GET `/me` | USER | — | 200 UserPrivate + ETag | 401 |
| PATCH `/me` | USER + If-Match | `{displayName?,bio?,preferredLocale?}` | 200 UserPrivate + ETag | 412,422 |
| GET `/creators/{handle}` | PUBLIC | — | 200 CreatorPublic | 404 |
| GET `/creators/{handle}/games` | PUBLIC | cursor, limit | 200 `Page<GameCard>` | 400,404 |
| GET `/me/following` | USER | cursor, limit | 200 `Page<CreatorPublic>` | 400 |
| GET `/me/following/{creatorId}` | USER | — | 200 `{isFollowing:boolean}`, no-store | 404 creator |
| PUT/DELETE `/me/following/{creatorId}` | VERIFIED | — | 204 | 404,422 SELF_FOLLOW |

Password 12–128 ký tự, cho phép paste/password manager; backend dùng password hashing thích hợp và chặn mật khẩu phổ biến bằng policy local được duyệt, không gửi raw password tới dịch vụ khác. Registration không cho tự cấp CREATOR. Admin cấp creator beta qua endpoint roles bên dưới.

## 5. Catalog, studio và media

| Method/path | Quyền | Input | Thành công | Lỗi đặc thù |
|---|---|---|---|---|
| GET `/games` | PUBLIC | q?, tag?, sort=NEWEST/RATING, locale=vi/en, cursor?, limit? | 200 `Page<GameCard>` | 400 |
| GET `/games/{slug}` | PUBLIC | locale? | 200 GameDetail | 404/410 |
| GET `/tags` | PUBLIC | locale? | 200 `{items:Tag[]}` taxonomy hữu hạn ≤100 | 400 |
| GET `/featured-games` | PUBLIC | locale?, limit≤12 | 200 `{items:GameCard[]}` | 400 |
| GET `/studio/games` | CREATOR | cursor, limit | 200 `Page<GameDraft>` | 403 |
| POST `/studio/games` | CREATOR + key | `{slug,defaultLocale,translations}` | 201 GameDraft + Location + ETag | 409 SLUG_TAKEN/GAME_QUOTA |
| GET `/studio/games/{gameId}` | OWNER | — | 200 GameDraft + ETag | 404 |
| PATCH `/studio/games/{gameId}` | OWNER + If-Match | whitelist trường draft | 200 GameDraft + ETag | 412,422 MEDIA_NOT_READY |
| POST `/studio/games/{gameId}/archival` | OWNER + If-Match + key | `{reason?}` | 202 Operation | 409 |
| POST `/studio/media` | CREATOR + key | `{kind}` | 201 MediaAsset | 409 quota |
| GET `/studio/media/{assetId}` | owner asset | — | 200 MediaAsset | 404 |
| DELETE `/studio/media/{assetId}` | owner asset | — | 204 hoặc202 Operation nếu GC pending | 409 ASSET_REFERENCED |
| GET `/studio/upload-policy` | CREATOR | — | 200 UploadPolicy | 403 |

TagDTO = `{id,slug,kind,label}`. Featured do admin quản lý; không dùng download/play counter làm xếp hạng trong MVP. Public rating sort chỉ các game có ≥5 review visible, tie-break ratingCount/id, game còn lại theo publishedAt; rule này được khóa trong contract P0.

## 6. Upload và phiên bản

| Method/path | Quyền | Input | Thành công | Lỗi đặc thù |
|---|---|---|---|---|
| POST `/studio/games/{gameId}/versions` | OWNER + key | `{label,changelog,artifactType:"HTML5_ZIP"}` | 201 Version | 409 VERSION_LABEL_TAKEN |
| GET `/studio/games/{gameId}/versions` | OWNER | cursor, limit | 200 `Page<Version>` | 404 |
| GET `/studio/versions/{versionId}` | OWNER | — | 200 Version | 404 |
| POST `/uploads` | owner target + key | `{targetType,targetId,fileName,sizeBytes,contentType}` | 201 UploadGrant | 409 QUOTA_EXCEEDED/UPLOAD_IN_PROGRESS, 413,415 |
| GET `/uploads/{uploadId}` | owner upload | — | 200 UploadStatus | 404 |
| POST `/uploads/{uploadId}/completion` | owner upload + key | `{etag?}` | 202 UploadStatus + Location | 409 OBJECT_NOT_FOUND/STATE_CONFLICT, 413,422 |
| DELETE `/uploads/{uploadId}` | owner upload | — | 204 khi ISSUED hoặc đã CANCELLED; GC async | 409 UPLOAD_ALREADY_QUEUED |
| POST `/uploads/{uploadId}/url-renewals` | owner upload + key | — | 200 `{url,headers,expiresAt}` cùng key object | 409 ALREADY_RECEIVED, 410 UPLOAD_EXPIRED |

Ví dụ yêu cầu tạo upload; UUID chỉ minh họa, không phải object thật:

```json
{"targetType":"GAME_VERSION","targetId":"0198b264-3456-7890-8123-0123456789ab","fileName":"space-runner.zip","sizeBytes":52428800,"contentType":"application/zip"}
```

`UploadGrant` trả `{upload:UploadStatus,method:"PUT",url:string,headers:{"Content-Type":"application/zip","If-None-Match":"*"},expiresAt,maxBytes}`. URL ký có TTL 5 phút; upload session30 phút; URL renewal chỉ khi session còn ISSUED và object chưa tồn tại. Không log URL. Client dùng XHR hoặc cơ chế có byte progress, gửi đúng signed headers và `credentials:omit`; upload xong gọi completion. R2 CORS expose ETag, allow PUT/HEAD/OPTIONS và headers đã ký; không dùng wildcard app origin.

Frontend xử lý riêng upload response của R2: network/CORS lỗi không chứng minh PUT chưa thành công; gọi status/completion trước cấp URL lại. PUT trả412 có thể là object đã có; không override, hỏi API xác minh. ETag gửi lên không đáng tin cho đến backend HEAD. Malware verdict không trả pattern/signature nhạy cảm cho creator.

## 7. Release, preview và play

| Method/path | Quyền | Input | Thành công | Lỗi đặc thù |
|---|---|---|---|---|
| POST `/studio/games/{gameId}/releases` | OWNER + key | `{versionId}` chụp draft hiện tại | 201 Release + ETag | 409 VERSION_NOT_READY |
| GET `/studio/games/{gameId}/releases` | OWNER | cursor, limit | 200 `Page<Release>` | 404 |
| GET `/studio/releases/{releaseId}` | OWNER | — | 200 Release + ETag | 404 |
| POST `/studio/releases/{releaseId}/submission` | OWNER + If-Match + key | — | 200 Release | 409 INVALID_STATE, 422 METADATA_INCOMPLETE |
| POST `/studio/releases/{releaseId}/preview-grants` | OWNER + key | — | 201 `{previewUrl,expiresAt}` | 409 VERSION_NOT_READY, 429 |
| POST `/studio/releases/{releaseId}/publication` | OWNER + If-Match + key | — | 202 Operation + Location | 409 NOT_APPROVED/GAME_SUSPENDED |
| POST `/studio/releases/{releaseId}/withdrawal` | OWNER + If-Match + key | `{reason?}` | 202 Operation | 409 |
| GET `/operations/{operationId}` | initiating owner hoặc MOD | — | 200 Operation | 404 |
| GET `/games/{gameId}/play` | PUBLIC | — | 200 PlayDescriptor, no-store | 404,409 PUBLICATION_PENDING, 410,503 |

`PlayDescriptor = {gameId,releaseId,versionLabel,frameUrl,entrypoint,policyVersion,sandboxTokens:["allow-scripts","allow-same-origin","allow-pointer-lock"],allowedFeatures:["fullscreen"],supportedInputs,availability:"AVAILABLE"}`. D1 chỉ nhận frameUrl nằm trong allowlist game domain, không render URL creator. Quyền fullscreen có thể đặt trên wrapper platform; không cấp popup/navigation/download cho frame.

Preview dùng hostname chứa opaque random token 128 bit, ví dụ `p-{token}.gavix-play.example.net`, grant TTL 5 phút lưu hash ở DB/control R2. Mọi asset cùng hostname nên cả đường dẫn `/assets/...` hoạt động; không lệ thuộc third-party cookie hoặc query token chỉ có ở index.html. Gateway kiểm grant expiry mỗi request, no-store cả browser/edge cho preview bytes, áp dụng cùng CSP. Token là bearer capability, không phải session; không log hostname nguyên vẹn, không crawl/index, không reuse origin sau expiry. Creator/moderator nhận grant qua authenticated API, không public preview link.

PlayDescriptor không khẳng định game đã “chạy thành công”. iframe load chỉ chứng minh navigation xong; khi game không có SDK ready event, UI cho phép tiếp tục/stop và hiển thị timeout mềm. MVP không bắt creator tích hợp SDK để đo playtime.

## 8. Community

| Method/path | Quyền | Input | Thành công | Lỗi đặc thù |
|---|---|---|---|---|
| GET `/games/{gameId}/reviews` | PUBLIC | cursor, limit | 200 `Page<Review>` | 404 |
| GET `/games/{gameId}/my-review` | VERIFIED | — | 200 Review/null, no-store | 404 game |
| PUT `/games/{gameId}/my-review` | VERIFIED | `{rating,body}` | 200 Review + ETag | 403 SELF_REVIEW, 422 |
| DELETE `/games/{gameId}/my-review` | VERIFIED | — | 204 | 404 game |
| GET `/games/{gameId}/comments` | PUBLIC | cursor, limit | 200 `Page<Comment>` | 404 |
| POST `/games/{gameId}/comments` | VERIFIED + key | `{body}` | 201 Comment + ETag | 422,429 |
| PATCH `/comments/{id}` | author + If-Match | `{body}` | 200 Comment + ETag | 404,412 |
| DELETE `/comments/{id}` | author | — | 204 | 404 |
| GET `/me/library` | USER | cursor, limit | 200 `Page<LibraryEntry>` | 401 |
| GET `/me/library/{gameId}` | USER | — | 200 `{isSaved:boolean}`, no-store | 404 game |
| PUT/DELETE `/me/library/{gameId}` | USER | — | 204 | 404 khi add game không khả dụng |
| POST `/reports` | VERIFIED + key | `{target:{type,id},reason,details}` | 201 `{id,status:"OPEN"}` | 409 REPORT_EXISTS, 422,429 |

PUT review là upsert idempotent theo(user, game); last-write-wins được chủ động chấp nhận chỉ cho review của chính user trong MVP; không áp If-Match cho endpoint PUT này. Report reason: MALWARE, ABUSE, COPYRIGHT, SEXUAL_CONTENT, VIOLENCE, SPAM, OTHER; details bắt buộc khi OTHER.

## 9. Moderation và admin

Tất cả endpoint dưới `/admin` được bảo vệ đồng thời bằng platform role và MFA perimeter; không chỉ giấu nút ở FE. Mọi decision yêu cầu key, reason và If-Match của target; ADMIN không tự bypass scan thất bại.

| Method/path | Quyền | Input | Thành công |
|---|---|---|---|
| GET `/admin/releases` | MOD | state=IN_REVIEW, cursor, limit | 200 `Page<Release>` |
| GET `/admin/releases/{id}` | MOD | — | 200 `{release:Release,scanSummary:ScanSummary,creator:CreatorPublic}` + ETag |
| GET `/admin/releases/{id}/decisions` | MOD | cursor, limit | 200 `Page<ModerationDecision>` |
| POST `/admin/releases/{id}/preview-grants` | MOD | — | 201 `{previewUrl,expiresAt}` |
| POST `/admin/releases/{id}/decisions` | MOD | `{decision:APPROVE/REJECT,reason,snapshotHash}` | 201 `{decisionId,release}`; 409 STALE_SNAPSHOT/SELF_REVIEW |
| GET `/admin/reports` | MOD | status, cursor, limit | 200 `Page<Report>` |
| POST `/admin/reports/{id}/decisions` | MOD | `{decision:RESOLVE/DISMISS,reason,action:NONE/HIDE_TARGET/SUSPEND_GAME}` | 201 `{decisionId,report,operationId:null/UUID}` |
| POST `/admin/games/{id}/suspensions` | MOD | `{reason}` | 202 Operation |
| DELETE `/admin/games/{id}/suspension` | ADMIN | `{reason}` | 204; game trở về DRAFT, không tự republish |
| PUT `/admin/users/{id}/roles/{role}` | ADMIN | `{reason}` | 204; chỉ grant CREATOR/MODERATOR theo policy |
| DELETE `/admin/users/{id}/roles/{role}` | ADMIN | `{reason}` | 204; revoke sessions nếu đổi quyền |
| PUT `/admin/featured-games` | MOD | `{gameIds:UUID[]}` tối đa 12, có thứ tự | 200 `{items:GameCard[]}` |
| GET `/admin/audit-events` | ADMIN | targetType?, targetId?, cursor, limit | 200 `Page<AuditEvent>` |

Admin đầu tiên được bootstrap ngoài public API theo runbook; không có self-service grant ADMIN. Tag catalog seed trong P1, editor taxonomy sau MVP. Không có generic endpoint ghi state tùy ý.

`HIDE_TARGET` chỉ áp dụng REVIEW/COMMENT; `SUSPEND_GAME` áp dụng GAME/RELEASE và suy ra gameId từ server; target/action không hợp lệ trả422. Report USER xử lý qua quy trình operator có audit trong MVP, không tự biến report thành khóa tài khoản. Mọi admin list/detail trả ETag của target mutable để decision gửi If-Match; lỗi admin dùng cùng401/403/404/409/412/422/429 như contract chung.

Operation là projection của durable job/control state, không thêm queue thứ hai: job DEAD→FAILED, SUCCEEDED→SUCCEEDED, còn retry→PENDING/RUNNING; chỉ trả SUCCEEDED khi side effect đã xác minh. Library/follow/review reads vẫn phải lọc suspension của tài khoản/nội dung theo policy.

## 10. Hợp đồng giữa FE và BE

1. Contract PR cập nhật schema, success/error example và permission trước implementation; cả D1/D2 review.
2. D1 generate API client, mock MSW từ fixture cho cùng contract SHA; D2 triển khai và chạy schema validation/contract tests.
3. Các endpoint trong một vertical slice hoàn tất trên staging trước khi mở slice tiếp theo; mock không được dùng làm bằng chứng backend đã xong.
4. CI kiểm OpenAPI lint, generated diff sạch, không breaking change không có migration, fixture/state enum đồng bộ. Không để FE tạo interface thứ hai lệch API.
5. Thêm field optional theo hướng tương thích; đổi enum/error/required field phải review cả hai. Release web và API theo thứ tự mở rộng server trước client; xóa field ở phase sau có thời hạn.

## 11. Các điểm cần spike

R2 signed conditional PUT/CORS trên Chrome/Firefox/Safari; byte limit trước/sau upload; preview bearer hostname; UUID/cursor generation; password/session/CSRF integration; typed client hỗ trợ Problem Details; cache/headers không bypass gateway. Kết quả cần bằng chứng runtime ở P0/P1, chưa được xác nhận bởi việc viết tài liệu này.


## Slice HTML5 và cộng đồng (13/11/2026)

Nhánh tích hợp thêm gateway cách ly, thư viện PostgreSQL, đánh giá/bình luận/theo dõi và báo cáo kiểm duyệt. Phạm vi nghiệm thu là môi trường cách ly; chưa triển khai production. Xem [runbook và giới hạn](HTML5_COMMUNITY_SETUP.md) và change log tương ứng trước khi tiếp quản.

## Admin accounts (v0.5.0)

ADMIN-only: GET `/admin/overview`, `/admin/users`, `/admin/users/{id}`, `/admin/audit`; PATCH `/admin/users/{id}/roles` yêu cầu CSRF/Origin/If-Match và lý do. Contract canonical trong `packages/api-contract/openapi.yaml`. Xem [quy tắc và lỗi](CHANGES_ADMIN_2026-11-13.md).
