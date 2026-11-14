# Studio: ảnh, popup và tương thích HTML/CDN

Phạm vi: sửa năm vấn đề chủ dự án báo trong Studio; hỗ trợ game dùng Tailwind/CDN theo yêu cầu bổ sung. Thay đổi và khởi động lại gateway **local**, không push hoặc triển khai production. Giữ nguyên các thay đổi chưa commit từ lượt trước.

## Kết quả và nguyên nhân

- Nút “Chọn file” chứa ký tự mũi tên bị sai encoding. Thay bằng icon; bộ chọn ảnh/ZIP dùng nút vi/en cùng font giao diện, không hiện nhãn mặc định của hệ điều hành.
- Một component kéo thả dùng chung cho ảnh bìa, nhiều screenshot và ZIP. Hiện tên/dung lượng; ảnh kiểm định dạng, dung lượng, một cover và tối đa năm screenshot trước khi gửi. Khóa thao tác trùng trong lúc tải ảnh, giữ metadata mới nhất khi tải nhiều ảnh liên tiếp.
- Preview trang giới thiệu, private playtest và lịch sử thông báo dùng dialog chung đặt ở `document.body`. Chỉ nội dung cuộn; header Đóng và footer Quay lại luôn thấy. Khóa cuộn nền; Escape, click nền và phục hồi focus hoạt động. Đóng playtest hủy request đang chờ, không tạo iframe chạy ngầm sau khi đã đóng.
- Toast ở góc trên, tự đóng sau tám giây hoặc khi cuộn; lịch sử và số chưa đọc vẫn giữ. Tác vụ upload ở góc dưới tự thu gọn khi cuộn, tự mở phần xử lý khi trạng thái chuyển sang lỗi. Hai lớp không chồng nhau và không bị container trang làm lệch vị trí.
- Little Hex Village không chạy vì CSP gateway cũ chặn Tailwind, Three.js và font tải ngoài. HTML có trong ZIP và đã qua scan; không phải lỗi tên file hay upload. Chính sách mới hỗ trợ HTTPS script/style/font/media, runtime compiler, HTTPS API/WSS và blob worker trên game origin cách ly. Bỏ cảnh báo “game phải tự chứa” trong Studio. **Giữ nguyên artifact đã upload; không cần nén hoặc tải lại.**

## File theo trách nhiệm

- `apps/web/src/components/studio-dialog.tsx`, `studio-file-dropzone.tsx`: component dùng chung mới.
- `studio-presentation-editor.tsx`, `draft-studio.tsx`, `build-upload-form.tsx`: ảnh, kéo thả và nhãn nút.
- `studio-private-preview.tsx`, `studio-notifications.tsx`, `studio-upload-provider.tsx`: vòng đời dialog/iframe, toast và bảng tác vụ.
- `apps/web/src/app/studio-experience.css`, `apps/web/src/lib/studio-experience-i18n.ts`, `community-i18n.ts`: responsive, font và nội dung vi/en.
- `infra/game-gateway/nginx.conf.template`: CSP tương thích trên game origin.
- `scripts/tests/check_studio_gateway.py`, `scripts/smoke-html5.mjs`: kiểm tra tương thích cùng biên cách ly/quyền truy cập.
- `docs/HTML5_COMMUNITY_SETUP.md`: cập nhật hướng dẫn đang áp dụng. Không đổi API contract, DB hoặc backend trong lượt sửa này.

## Bằng chứng xác minh

- ESLint, TypeScript và 29 unit tests đạt. Next production build đạt khi gọi Next CLI trực tiếp bằng Node 24.22.1 có sẵn; lần chạy qua launcher pnpm của môi trường gặp `spawn UNKNOWN` ở TypeScript worker. Không tắt bước kiểm tra kiểu hoặc đổi config build để vượt lỗi. Node 24.18.0 được dự án ghim hiện không có trong launcher hệ thống của phiên này.
- Direct Python Playwright + Chrome headless: 17 hành trình Studio cũ đạt (`test-results/studio-repair-regression.log`). API/account/Drive mutations được intercept; không dùng session riêng của người dùng.
- Bảy ca mới desktop/mobile, vi/en đạt: kéo thả cover/hai screenshot, từ chối loại ảnh sai/quá năm ảnh trước API; mở hộp chọn file thật; ZIP dùng CDN không bị chặn; preview nội dung dài cuộn 2.939–3.210 px nhưng Đóng/Quay lại vẫn trong viewport; nền không cuộn; focus trở lại nút mở; Escape/click nền; lịch sử thông báo dài; toast đóng khi cuộn; đóng private preview trước khi response về không tạo iframe. `test-results/studio-repairs-20261113/results.json` cùng PNG đã kiểm tra trực quan.
- Hai ca bổ sung đạt: toast tự hết sau tám giây và đóng thủ công; upload mobile thu gọn khi cuộn, lỗi xác nhận tự mở nút Tiếp tục, retry không truyền lại file. `test-results/studio-repair-extra.log`, `test-results/studio-repairs-20261113/mobile-upload-recovery.png`.
- Studio local không đăng nhập được mở trực tiếp trên desktop/mobile, không intercept API: HTTP 200, không pageerror, không tràn ngang. Ảnh `desktop-anonymous-live.png` và `mobile-anonymous-live.png` trong thư mục bằng chứng.
- Gateway Nginx thật và browser thật: HTML tên có khoảng trắng/thư mục con, local JS, HTTPS JS/CSS, runtime compiler, HTTPS API với CORS, blob worker đạt. Kiểm chứng không đọc được DOM platform/localStorage; sai token, unpublished public URL, file thiếu và capability bị thu hồi đều bị chặn. Header Cookie/Authorization không chuyển tới upstream; token không xuất hiện trong log. HTTPS resources ở suite hồi quy là fixture có chủ đích, không được báo là CDN live. `test-results/studio-gateway-acceptance/results.json`.
- Bản **Little Hex Village nguyên gốc** của release `c855a537-ef9d-41bf-b8a2-6491b5f20496` chạy trên Nginx cách ly với cùng template. Tải **Tailwind CDN, Three.js r128 và Google Fonts thật**, có WebGL canvas và gameApp, CSS flex đúng, không JavaScript pageerror. Đã bấm mở/đóng trại, mở/đóng cài đặt và xoay camera bằng phím. Desktop và mobile landscape đạt thao tác; mobile portrait khởi động được nhưng HUD cố định của chính game chưa vừa màn hình. Không sửa mã game để che hạn chế responsive này. `test-results/studio-little-hex-acceptance/results.json` và ảnh desktop/mobile.
- Gateway local trả health 200 và CSP mới; Studio local trả 200. Không tuyên bố đã đăng nhập Google hoặc upload Drive lại trong lượt này. AGY đã bị tool policy từ chối ở phiên làm việc này; bằng chứng browser ở trên là **Direct Python Playwright**, không phải AGY.
- Database local vẫn giữ release Little Hex ở `AWAITING_REVIEW`, `html_ready=true`, ZIP 27.468 bytes; SHA-256 của HTML trên volume đang chạy trùng tuyệt đối bản dùng để test (`47870e150864408d7d15a199a69c6d4d2d6a08a9d592cbd827d68fd87a576640`). Không phát hành game hoặc đổi dữ liệu người dùng để vượt kiểm thử.

## Biên tương thích

CSP platform, opaque sandbox, kiểm quyền từng asset, thời hạn preview, scanner và moderation được giữ. Script CDN chạy bên trong game, không nhận session của GAVIX. CDN có thể thay đổi độc lập và không thuộc kết quả quét ZIP. Chấp nhận HTML có CDN không có nghĩa GAVIX chạy PHP/Node, sửa lỗi của code game, bỏ CORS của dịch vụ ngoài hoặc cung cấp localStorage/service worker cho opaque iframe.

Nguồn kỹ thuật: [Tailwind Play CDN](https://v3.tailwindcss.com/docs/installation/play-cdn), [MDN script-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src), [MDN CSP sandbox](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox). Các quyết định cho phép kết nối/runtime compiler là phạm vi tương thích GAVIX đã triển khai theo yêu cầu chủ dự án.

## Kiểm tra lại trên máy

F5 Studio → mở phiên bản Little Hex Village đã upload → Chơi thử riêng tư. Không upload lại hoặc sửa tên HTML. Thử kéo ảnh vào ô ảnh bìa/screenshot, mở xem trước rồi cuộn cuối: Đóng và Quay lại vẫn hiển thị.
