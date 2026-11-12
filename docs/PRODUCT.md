# GAVIX — Product specification

Trạng thái: baseline thiết kế đã được người dùng duyệt ngày 12/11/2026; chưa implementation. Chủ trách nhiệm sản phẩm: người dùng/chủ dự án. Developer 1 (D1) phụ trách trải nghiệm; Developer 2 (D2) phụ trách tính đúng đắn và vận hành.

## 1. Tầm nhìn và đối tượng

GAVIX giảm khoảng cách giữa “tôi vừa tạo một game” và “người khác có thể chơi và góp ý”. Học cách tổ chức thư viện và trang game của Steam/Epic, khả năng đăng game độc lập của itch.io và vòng lặp creator–player của Roblox. Thiết kế thương hiệu, bố cục và asset riêng; không sao chép logo, artwork hoặc nội dung của các nền tảng này.

Ba nhóm chính: người chơi muốn thử game nhanh; creator nhỏ cần chỗ host/phân phối và nhận phản hồi; moderator cần kiểm tra release và xử lý báo cáo. “Revoltg” trong yêu cầu chưa xác định được sản phẩm tham chiếu cụ thể; không tự thêm chức năng từ một tên chưa rõ. Điều này không chặn kế hoạch nền tảng game đã mô tả.

## 2. Phạm vi MVP

| Nhóm | Bắt buộc có trước production MVP | Không nằm trong MVP |
|---|---|---|
| Khám phá | Trang khám phá, mới phát hành, tuyển chọn thủ công, tìm tên/mô tả, tag/genre, phân trang | Recommendation ML, trending chống gian lận phức tạp |
| Danh tính | Đăng ký/login/logout, xác minh email, quên/reset mật khẩu, profile, role | OAuth đa nhà cung cấp, tổ chức/team creator |
| Creator | Game draft, metadata vi/en, cover/screenshots, upload ZIP, version/changelog, theo dõi trạng thái, submit/release/withdraw | IDE, AI generation, build farm, nhiều track phát hành |
| Chơi | Game HTML5 static tự chứa, iframe cô lập, fullscreen do người chơi bấm, loading/error/retry/stop | Multiplayer server, WebSocket ngoài, ads, cloud saves, ngoại tuyến |
| Cộng đồng | Review 1–5 sao một người/một game; comment phẳng; follow creator; report | Chat, DM, realtime notification, comment nhiều tầng |
| Thư viện | Thêm/xóa game, thư viện riêng, mở current release | Quyền sở hữu trả phí, DRM, tải/cập nhật launcher |
| Vận hành | Moderator queue, approve/reject, suspend game, report queue, audit, quota, backup/restore | Tự động duyệt hoàn toàn bằng AI |
| Ngôn ngữ | UI tiếng Việt/Anh, metadata có fallback và khai báo ngôn ngữ game | Dịch tự động nội dung creator |

AI assistance là nhãn do creator khai báo (`NONE`, `ASSISTED`, `GENERATED`, `UNSPECIFIED`), không phải chứng nhận nguồn gốc hoặc chất lượng. Không thu API key AI của creator. Không chạy build scripts, npm install hoặc mã nguồn do creator nộp trên server.

## 3. User stories và tiêu chí sản phẩm

| ID | Câu chuyện | Điều kiện chấp nhận |
|---|---|---|
| US01 | Khách tìm game và vào trang chi tiết | Tìm/lọc/phân trang hoạt động; chỉ release công khai hợp lệ; URL chia sẻ ổn định |
| US02 | Người chơi bấm Chơi | Có loading, hướng dẫn điều khiển, retry/stop; không cần tài khoản; game không đọc được session ứng dụng |
| US03 | Người dùng đăng ký | Email verification và password recovery hoạt động; thông báo lỗi không lộ email tồn tại |
| US04 | Creator gửi game | Tiến độ upload chính xác, lỗi quota/ZIP không hợp lệ rõ ràng, reload trang xem tiếp trạng thái |
| US05 | Creator cập nhật version | Release cũ tiếp tục chơi trong khi bản mới được quét/duyệt; publish không làm mất dữ liệu khi retry |
| US06 | Moderator duyệt | Xem đúng snapshot metadata và đúng bytes đã quét; reject có lý do; không thể tự duyệt nội dung của mình |
| US07 | Player phản hồi | Review/comment chỉ dành cho tài khoản đã xác minh; sửa/xóa nội dung của mình; owner game không tự chấm sao |
| US08 | Player lưu game/follow | Thao tác idempotent, hiện đúng sau tải lại; library riêng; không tạo bản ghi trùng |
| US09 | Người dùng đổi ngôn ngữ | UI, validation, email và trạng thái dùng locale nhất quán; nội dung chưa dịch có fallback rõ |
| US10 | Operator gỡ nội dung nguy hiểm | Danh mục chặn ngay theo DB; edge chặn yêu cầu mới sau thời hạn đã kiểm chứng; có trạng thái pending và audit |
| US11 | Người dùng báo cáo | Report có lý do, ID theo dõi; moderator xử lý và lưu quyết định; không lộ người báo cáo cho creator |
| US12 | Operator khôi phục sự cố | Restore DB và artifact trên môi trường trống, không tự công khai release đã bị chặn |

## 4. Hợp đồng tương thích game HTML5

Một ZIP, `index.html` ở thư mục gốc, đường dẫn tương đối hoặc bắt đầu từ `/` trong hostname release. Không tự sửa cấu trúc ZIP mơ hồ. Hỗ trợ HTML/CSS/JS, ES modules, JSON, ảnh raster, font, audio, WASM single-thread nếu spike xác nhận. Không đòi hỏi code game dùng React/Next.js.

- Không gọi API/server bên ngoài; tất cả asset cần đóng gói cùng game. Không iframe lồng, form submit, popup, download tự động hoặc navigation top.
- Không Service Worker, SharedWorker, Web Worker trong baseline (`worker-src 'none'`); không SharedArrayBuffer/COOP/COEP, multi-thread WASM, Unity/Unreal WebGL trong cam kết MVP.
- LocalStorage của release chỉ là best-effort trên trình duyệt; browser có thể partition hoặc chặn storage bên thứ ba. Không cam kết save liên phiên hoặc chuyển save giữa release.
- CSP có thể cho inline script để tương thích export HTML5 đơn giản, nhưng không cho JS `eval`. `wasm-unsafe-eval` chỉ cho WASM theo browser matrix. Build cần `unsafe-eval` bị từ chối baseline.
- Không tự động phát âm thanh trước thao tác người dùng. Game có nhãn keyboard/touch/gamepad và cảnh báo nếu chưa hỗ trợ mobile.
- Giới hạn 100 MiB ZIP, 500 MiB giải nén, 2.000 file, 100 MiB/file sau giải nén, depth 12, path 240 ký tự, tỷ lệ giải nén tối đa 100: 1; tất cả là cấu hình khởi điểm phải thử bằng corpus thật.

Giới hạn kỹ thuật được kiểm tra lại trong SECURITY; frontend hiển thị cùng policy version lấy từ API để tránh lệch số.

## 5. Hành vi nghiệp vụ

**Game và release:** game là danh tính ổn định, version là artifact immutable, release ghép version với snapshot nội dung đã duyệt. Trang công khai luôn đọc snapshot release hiện tại, không đọc draft đang sửa. Một game có tối đa một current release.

**Review:** 1–5 sao, một review đang hiệu lực/user/game; điểm tổng hợp không đồng nghĩa đã chơi hoặc đã mua. Không gắn nhãn “verified purchase”. Bản review bị ẩn/xóa không được tính điểm.

**Comment:** plain text, phẳng, tối đa 2.000 ký tự, không render HTML. Review body tối đa 4.000 ký tự. Không cho embed URL/media trong MVP.

**Follow:** theo dõi creator trong profile và danh sách đang theo dõi; không hứa gửi notification khi chưa có tính năng đó. Không tự follow bản thân.

**Library:** bookmark riêng tư, không phải sở hữu game. Game bị suspend vẫn hiện trạng thái “không khả dụng” trong library, không có nút chơi hoặc title/cover bị cấm nếu quyết định moderation yêu cầu ẩn.

**Xóa:** withdraw release để dừng phân phối; archive game để ẩn khỏi catalog. Chưa có nút xóa vĩnh viễn tài khoản tự phục vụ; phải có quy trình tiếp nhận yêu cầu và thực thi xóa/ẩn danh được kiểm thử trước public beta.

## 6. Quy mô và thành công

Giả định lập capacity: 1.000 MAU beta, 100 creator, khoảng 500 game, 100.000 lượt mở game/tháng; public MVP kiểm thử bằng dataset 10.000 game. MAU, lượt mở iframe, request CDN và người chơi đồng thời là các đại lượng khác nhau.

Mục tiêu beta 2 tuần: ít nhất 10 creator độc lập đưa 20 game phù hợp lên platform; ≥90% lần upload hợp lệ hoàn thành không cần can thiệp; không phát hiện vượt origin hoặc phát hành trước duyệt. Thời gian từ upload xong tới đủ điều kiện review p95 ≤5 phút dưới mức tải đã công bố, không bao gồm thời gian chờ moderator.

SLO kỹ thuật, cách đo và điều kiện tải nằm trong TESTING/OPERATIONS; không suy ra năng lực production từ số người dùng dự kiến.

## 7. Phần mở rộng sau MVP

P6: nâng giới hạn file, multipart resume, creator analytics, thông báo, wishlist, đánh giá nhu cầu OAuth. P7: desktop artifact theo platform/architecture, signing/checksum/download entitlement, quét riêng Windows/macOS/Linux. P8: marketplace, thuế/payment/refund/fraud và launcher bằng dự án có ADR riêng.

Chỉ giữ các seam `artifactType`, version/release immutable và interface storage. Không tạo bảng payment, dịch vụ entitlement hoặc app launcher trước khi có nhu cầu đã duyệt.
