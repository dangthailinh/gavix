# GAVIX — Profile và social API

Ngày 14/11/2026. Owner D2; D1/D2 review contract, D3 review migration/proxy. API trên `codex/profile-api`; theo yêu cầu tiếp theo đã tích hợp giao diện D1, xem [PROFILE_UI.md](PROFILE_UI.md). Chưa deployment production. OpenAPI chuẩn: `packages/api-contract/openapi.yaml` (0.7.0); TypeScript sinh bằng `pnpm contracts:generate`.

## Bắt đầu

Chạy theo [ACCOUNT_SETUP.md](ACCOUNT_SETUP.md). Đường dẫn dưới đây có prefix `/api/v1`. Session cookie, Origin đúng cấu hình và CSRF áp dụng như tài khoản hiện tại. Actor/role lấy từ session, không từ body.

1. Đăng nhập bằng phương thức được cấu hình thật; lấy CSRF mới từ `GET /auth/csrf`.
2. `GET /me/profile-settings` lấy settings và ETag. Cùng version dùng bởi `GET/PATCH /me`, settings và media.
3. PATCH với If-Match, ví dụ `{"libraryVisibility":"FRIENDS_ONLY","featuredGameIds":[]}`. Trường không gửi giữ nguyên; explicit null/unknown fields bị từ chối. Dùng ETag mới cho lần sửa sau.
4. `GET /profiles/{id}` hoặc `/profiles/by-handle/{handle}` trả dữ liệu theo quyền người xem. Không dùng Account private DTO làm public profile.

## Endpoint

| Method/path | Hành vi |
|---|---|
| GET `/profiles/{id}`, `/profiles/by-handle/{handle}` | Danh tính, chi tiết, game nổi bật, quyền/số lượng từng section |
| GET `/profiles/{id}/games`, `/library`, `/reviews` | Game published, game đã lưu còn khả dụng, review không bị ẩn |
| GET `/profiles/{id}/friends`, `/followers`, `/following` | Quan hệ hiện tại; lọc inactive/moderated/blocked trước phân trang |
| GET `/profiles/{id}/activity`, `/comments` | Hoạt động và bình luận theo quyền |
| GET/PATCH `/me/profile-settings` | Privacy, quyền bình luận, tối đa 6 game nổi bật unique; PATCH dùng If-Match |
| PUT/DELETE `/me/profile-media/{slot}` | slot avatar/banner, dùng If-Match; trả settings + ETag |
| GET `/profile-media/{id}` | Ảnh hiện tại, kiểm quyền mỗi request |
| GET `/me/friend-requests?direction=incoming|outgoing` | Lời mời pending, mặc định incoming |
| POST `/me/friend-requests` | Body `{"targetUserId":"UUID"}`; trả 200 khi tạo hoặc retry cùng hướng |
| DELETE `/me/friend-requests/{id}` | Người gửi hủy |
| POST `/me/friend-requests/{id}/accept`, `/decline` | Chỉ người nhận xử lý |
| GET `/me/friends`; DELETE `/me/friends/{userId}` | Danh sách của mình; unfriend hai chiều |
| GET `/me/blocks`; PUT/DELETE `/me/blocks/{userId}` | Chặn/bỏ chặn; không phục hồi quan hệ cũ |
| POST `/profiles/{id}/comments` | Body `{body}`, plain text <=2.000 ký tự, trả 201 |
| DELETE `/profile-comments/{id}` | Tác giả hoặc chủ profile xóa mềm |
| POST `/profile-reports` | Body `{kind,targetId,reason}`; kind PROFILE/PROFILE_COMMENT; reason <=500 ký tự |
| GET `/admin/profile-reports` | Queue riêng, MODERATOR/ADMIN |
| GET `/admin/profile-reports/{id}/media/{slot}` | Moderator xem ảnh của profile được báo cáo, kể cả ảnh private/hidden |
| POST `/admin/profile-reports/{id}/resolve` | Body `{action:HIDE|DISMISS,reason}`; audit và đóng các report pending cùng target |
| POST `/admin/profiles/{id}/restore` | Body `{reason}`; khôi phục profile bị ẩn, ghi audit |
| GET `/me/profile-notifications` | Lời mời, chấp nhận, bình luận; kèm unreadCount |
| POST `/me/profile-notifications/read` | Body `{"throughId":"123"}`; chỉ thông báo của session hiện tại |

Danh sách mới nhận cursor và limit (mặc định 20, tối đa 50), trả `{items,nextCursor}`. Cursor thường là opaque; notifications dùng ID bigint dạng chuỗi thập phân để giữ độ chính xác JavaScript. API cũ giữ pagination hiện có.

## Privacy và quan hệ

| Thiết lập | Mặc định |
|---|---|
| profileVisibility | PUBLIC |
| library/reviews/friends/followers/following/activityVisibility | PRIVATE |
| commentsVisibility, commentPermission | FRIENDS_ONLY |

Visibility hỗ trợ PUBLIC/FRIENDS_ONLY/PRIVATE; commentPermission hỗ trợ DISABLED/FRIENDS_ONLY/VERIFIED_USERS. Handle/tên/avatar vẫn nhận diện công khai khi profile private. Bio/banner/ngày tham gia/showcase theo profileVisibility; đây cũng là giới hạn ngoài cùng cho mọi section. Owner xem dữ liệu của mình. Moderator không tự có quyền xem private profile qua API public; nội dung báo cáo dùng endpoint quản trị riêng.

Section ẩn có `visible=false,count=null`; bio/banner/createdAt/featuredGames bị ẩn trả null. Endpoint section trả `403 PROFILE_SECTION_PRIVATE`. Missing/inactive/moderated profile trả 404 cho người ngoài. Khi moderation, creator/review/comment dùng attribution trung tính; owner thấy settings.moderated nhưng không sửa qua API mới hoặc `/me` để tái xuất hiện. URL media public bị thu hồi; moderator khôi phục qua endpoint riêng.

`viewer` trả trạng thái theo session để UI không phải quét danh sách quan hệ: owner/canEdit/canInteract/canComment/canFollow, following, blockedByMe/interactionBlocked, relationship NONE/FRIENDS/INCOMING/OUTGOING và friendRequestId. Guest nhận các khả năng false; không có email/roles/trạng thái xác minh của chủ profile trong đối tượng này. Các mutation vẫn tự kiểm quyền; UI không phải ranh giới bảo mật.

Game đã phát hành và review tại trang game vẫn public như trước. Privacy của danh sách review trên profile không xóa review ở trang game. Activity tổng hợp SAVED_GAME/REVIEW/PUBLISHED_GAME từ dữ liệu hiện tại và áp thêm privacy thư viện/review. Game bị gỡ hoặc nội dung hidden không xuất hiện trong danh sách/số đếm. Showcase là lựa chọn chia sẻ riêng; chỉ nhận <=6 game published, không tự công khai toàn bộ library.

Lời mời ngược chiều trả `409 INCOMING_FRIEND_REQUEST_EXISTS`, không tự accept. Retry lời mời/accept không tạo quan hệ hoặc thông báo trùng. Accept cũ sau unfriend không khôi phục quan hệ. Block xóa friendship, pending requests và follows hai chiều trong transaction; ngăn invite/follow/comment/review mới giữa hai người và suppress notifications. Block không làm biến mất game/review vốn đã public. Unblock chỉ bỏ block của người gọi.

Follow tiếp tục dành cho nhà phát triển có game published. Tạo tương tác cần ACTIVE + verified email, dùng limiter chung 20 mutation/phút/user. Rút lui (xóa nội dung mình, hủy/từ chối lời mời, unfriend/unfollow, block/unblock) chỉ cần ACTIVE. Limiter hiện tại dùng bộ nhớ một backend; cần shared limiter trước scale nhiều replica.

## Media, notifications và lỗi

Ảnh là raw `image/png`/`image/jpeg`, không multipart; tối đa 2 MiB input/output, <=4096 mỗi chiều, <=8 triệu pixel. Server giải mã/mã hóa lại để bỏ metadata/payload phụ; không fetch URL. Lưu bytea PostgreSQL, tối đa hai slot/account, 10 upload/phút/user. Nginx nâng riêng route ảnh profile lên 2 MiB, giữ route khác 1 MiB. Vượt proxy trả 413; lỗi ảnh/backend trả 422. URL ảnh cũ hết hiệu lực sau thay/xóa; banner theo privacy. Response no-store/nosniff.

Thông báo tạo cùng transaction nghiệp vụ; polling, chưa mail/push/WebSocket. Lọc actor inactive/moderated/blocked và comment hidden trước cả pagination/unreadCount. Request đã xử lý, comment bị xóa, block sẽ suppress thông báo tương ứng; unblock/restore không gửi lại các thông báo đã suppress. Không thay `/studio/notifications`.

Lỗi chính: 400 INVALID_REQUEST; 401 AUTHENTICATION_REQUIRED; 403 PROFILE_SECTION_PRIVATE/INTERACTION_BLOCKED/PROFILE_MODERATED/VERIFIED_ACCOUNT_REQUIRED; 404 PROFILE_NOT_FOUND; 409 ALREADY_FRIENDS/INCOMING_FRIEND_REQUEST_EXISTS/FRIEND_REQUEST_RESOLVED; 412 PROFILE_VERSION_CONFLICT; 415 MEDIA_TYPE_UNSUPPORTED; 422 INVALID_CURSOR/INVALID_PAGE_LIMIT/INVALID_FEATURED_GAMES/IMAGE_*; 428 PROFILE_VERSION_REQUIRED; 429 RATE_LIMITED; 503 DEPENDENCY_UNAVAILABLE. Khi conflict phải đọc lại trước sửa. Origin thiếu/sai/nhiều giá trị hoặc CSRF sai đều bị chặn.

## Phần để tiếp tục sau

Từ slice 15/11/2026, `capabilities.progression=true`; `progression` chứa số liệu theo quyền riêng tư hoặc null nếu bị ẩn. Thành tích/XP/huy hiệu/giờ chơi đã có API HTML5 và SDK/server PC theo quyết định tiếp theo của chủ dự án. Xem [Progression API](PROGRESSION_API.md) cho nguồn dữ liệu, luật XP, phiên chơi và tích hợp server. Chat, launcher và marketplace vẫn ngoài phạm vi.

Tham khảo: [Steam privacy](https://help.steampowered.com/en/faqs/view/588C-C67D-0251-C276), [Steam private games](https://help.steampowered.com/en/faqs/view/1150-C06F-4D62-4966), [Steam badges](https://steamcommunity.com/tradingcards/faq/), [Epic profile/achievements](https://store.epicgames.com/en-US/news/the-epic-games-store-my-achievements-update). GAVIX dùng phạm vi/mặc định riêng đã được chủ dự án chọn.
