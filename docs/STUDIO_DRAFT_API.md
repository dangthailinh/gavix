# Studio Draft API

Ngày 13/11/2026. Phạm vi được yêu cầu: **chỉ API**, gồm bản nháp và nhiều thể loại. Owner D2; D1 review contract, D3 review migration/tests. Không sửa UI, không tự push/deploy. Các route dưới đây là implementation hiện tại; phần game trong API.md là baseline thiết kế cũ.

Cập nhật cùng ngày: sau khi hoàn thành API, chủ dự án yêu cầu nối giao diện. Studio đã dùng các endpoint này và hỗ trợ nhiều thể loại; xem [thay đổi UI và bằng chứng](CHANGES_STUDIO_UI_2026-11-13.md). Yêu cầu API-only phía trên mô tả lượt trước, không còn là giới hạn của lượt nối UI.

Cập nhật Studio experience: Studio dùng một luồng Thông tin game → Chọn file → Theo dõi trạng thái. Metadata hợp lệ được tự lưu sau 1,5 giây dừng nhập; “Chọn file” chờ lưu xong và giữ cùng gameId cho upload. Chỉ khi hết quota draft, UI cho phép upload trực tiếp không tạo draft mới. Game và các phiên bản được gom trong “Game của tôi”. Xem [thay đổi mới nhất](CHANGES_STUDIO_EXPERIENCE_2026-11-13.md); change log UX trước đó là lịch sử.

## Endpoint và quyền

Base `/api/v1`. Cần session của tài khoản ACTIVE, email đã xác minh và role CREATOR hoặc ADMIN. Owner lấy từ principal/DB; không nhận ownerId/role trong payload. Mutation cần Origin chính xác và CSRF mới lấy từ `GET /auth/csrf`.

| Method/path | Kết quả |
|---|---|
| POST `/studio/games` | Tạo bản nháp riêng tư, 201 + Location + ETag |
| GET `/studio/games?page=0` | Bản nháp của mình, `{items,page,hasMore}`, 20/trang |
| GET `/studio/games/{id}` | Đọc bản nháp + ETag; resource của creator khác trả 404 |
| PATCH `/studio/games/{id}` | Gửi toàn bộ các trường metadata bên dưới + If-Match, trả metadata mới + ETag |

Draft API dùng PostgreSQL, hoạt động cả khi Drive/HTML5 đang tắt. Không tạo upload, không chạy ZIP, không đưa game vào catalog. Tối đa 50 bản nháp chưa có release/creator; game đã gửi không tiếp tục chiếm quota draft. Chưa có endpoint xóa/archive bản nháp. Phân trang `page` 0–1000, thứ tự createdAt và UUID giảm dần.

## Tạo và sửa bản nháp

Ví dụ body POST, thay clientRequestId bằng UUID mới cho mỗi thao tác tạo có chủ đích:

```json
{
  "clientRequestId": "291c52bc-7e5a-45b4-a546-8e0a3b5f0fd9",
  "metadata": {
    "title": "Mèo phiêu lưu",
    "description": "Khám phá khu rừng và giải các câu đố trên đường đi.",
    "category": "adventure",
    "categories": ["adventure", "puzzle"],
    "platform": "HTML5",
    "aiAssisted": false
  }
}
```

Response `GameDraft` có `id`, `gameId` (cùng UUID), toàn bộ metadata, `version`, `createdAt`, `updatedAt`. Không có URL chơi, file bytes hoặc claim đã phát hành.

- Retry POST giữ nguyên clientRequestId và metadata ban đầu: nhận cùng bản nháp, kể cả khi đã sửa sau đó. Cùng key nhưng đổi metadata trả `409 IDEMPOTENCY_CONFLICT`. Key được giữ cùng draft, không có TTL tự xóa.
- PATCH gửi **object metadata trực tiếp**, không bọc trong `metadata`, và header `If-Match: "0"` (giá trị ETag nhận trước đó). Tất cả trường metadata đều bắt buộc; không phải JSON Patch hay partial merge. Phiên bản tăng sau mỗi lần cập nhật.
- Thiếu If-Match trả `428 DRAFT_VERSION_REQUIRED`; sai định dạng 400; phiên bản cũ `412 DRAFT_VERSION_CONFLICT`. Khi 412, tải lại draft và cho người dùng quyết định hợp nhất, không ghi đè tự động.
- Tên 2–80, mô tả 10–2000 ký tự sau trim; platform WINDOWS/LINUX/MACOS/HTML5. Boolean aiAssisted bắt buộc. Field ngoài schema bị từ chối.
- `categories` có 1–5 phần tử khác nhau trong action/adventure/puzzle/casual/simulation. `category` giữ tương thích và phải bằng phần tử đầu. Rỗng, trùng, giá trị lạ hoặc primary không khớp bị từ chối 422.
- Tất cả response draft là `Cache-Control: no-store`. Draft và nội dung sửa mới không xuất hiện trong public catalog.
- `presentation` tùy chọn giữ tương thích: instructions, devices, changelog, coverId và screenshotIds. Ảnh phải thuộc đúng game/chủ sở hữu. Metadata của release chụp riêng tại lúc upload; sửa draft không sửa bản đang phát hành.

## Đưa file game đã có lên đúng game

API upload đã tồn tại, không tạo upload service thứ hai. Sau khi lưu draft:

1. Đọc `GET /storage/config`; kiểm tra enabled, scanEnabled, html5Enabled theo môi trường. Nếu Drive chưa bật, create upload trả `503 DRIVE_DISABLED`; HTML5 chưa bật trả `503 HTML5_DISABLED`.
2. Gọi `POST /creator/game-builds` với `gameId` của draft, metadata muốn chụp cho release, `categories`, `versionLabel`, `fileName`, `bytes`, `sha256` và clientRequestId riêng cho upload. Giới hạn ZIP hiện tại 100 MiB. Xem [Drive storage](DRIVE_STORAGE.md).
3. Dùng uploadUrl trả về để gửi file trực tiếp đến Drive; không gửi ZIP qua API draft. URL là capability riêng tư, không log/lưu trữ công khai. Gọi `/creator/game-builds/{releaseId}/complete` để xác minh và đưa vào hàng quét.
4. Quy trình quét, giải nén HTML5, kiểm duyệt và gateway giữ nguyên. Không tự publish hoặc bỏ qua scanner khi thiếu dịch vụ. Xem [HTML5 setup](HTML5_COMMUNITY_SETUP.md).

Release chụp metadata bất biến từ request upload. Sửa draft sau đó không thay đổi release đã upload/publish. Upload có thể dùng metadata khác draft một cách có chủ đích; backend vẫn xác minh ownership game. Version mới tiếp tục dùng cùng gameId.

API release cũ gửi riêng `category` vẫn được hỗ trợ: backend hiểu `categories=[category]`. Release responses luôn trả cả hai trường. `GET /games?category=puzzle` tìm theo bất kỳ thể loại đã chọn, không chỉ primary; các điều kiện published/current/active vẫn áp dụng.

## Migration và kiểm chứng

Migration mới `V202611130005__game_drafts.sql` tạo game_drafts, composite FK khớp game/owner, index phân trang và idempotency key; thêm categories cho game_releases, backfill từ category cũ. Cột release categories cho phép NULL để phiên bản backend cũ còn insert được; phiên bản mới đọc NULL như `[category]`. Không sửa initializer hoặc migration đã áp dụng.

Backup và thử migrate trên DB cách ly trước môi trường dùng chung. Rollback code giữ nguyên tables/cột/history; không drop hoặc Flyway repair. Dữ liệu nhiều thể loại vẫn còn nhưng client/backend cũ chỉ hiểu primary category.

Tests API ở [change log](CHANGES_STUDIO_API_2026-11-13.md), kiểm chứng giao diện ở [change log UI](CHANGES_STUDIO_UI_2026-11-13.md). Upload game của người dùng với Drive thật và deployment chưa được thực hiện trong hai lượt này.
