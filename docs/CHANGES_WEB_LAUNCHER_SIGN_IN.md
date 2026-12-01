# Đồng bộ đăng nhập web và GAVIX Launcher

Trang Game AI và trang kết nối launcher dùng chung hai lựa chọn Google/GitHub, trạng thái nhà cung cấp và luồng OAuth. Đăng nhập từ danh mục hoặc trang chi tiết đưa người chơi về đúng đường dẫn đã kiểm tra. Khi kết nối launcher, người chơi xác nhận tên tài khoản web. Nếu phiên web đã đổi sang tài khoản khác, API trả HTTP 409 và giao diện yêu cầu xác nhận lại.

Trường expectedAccountId là tùy chọn để các launcher và trang kết nối cũ tiếp tục hoạt động. Máy chủ phát mã dùng một lần cho tài khoản trong phiên đã xác thực. Bản này dùng cấu hình OAuth và cơ sở dữ liệu hiện có. Để hoàn tác, triển khai lại bộ image trước đó.

## Kiểm chứng cục bộ

- 58 kiểm thử web và 38 kiểm thử backend đã qua, gồm OAuth Google/GitHub với nhà cung cấp thử nghiệm, đường quay lại, grant một lần và phiên desktop độc lập.
- Microsoft Edge ở kích thước desktop tiếng Anh và mobile tiếng Việt đã kiểm tra danh mục, nhà cung cấp bị tắt, chọn lại tài khoản và chuyển mã về launcher qua loopback với API kiểm thử.
- Web production build, đối chiếu OpenAPI với TypeScript và lint các file web thay đổi đã qua. GAVIX Launcher 0.10.2 đã được cài và mở trên Windows để kiểm tra ba lựa chọn đăng nhập. Bản phát hành web này chỉ chứa thay đổi web, API và kiểm thử.
