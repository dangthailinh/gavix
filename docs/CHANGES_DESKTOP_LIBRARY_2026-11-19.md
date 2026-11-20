# Thư viện GAVIX Launcher 0.2.0 trên Windows

Danh mục desktop đọc bản chụp Y8 đã duyệt của website, đóng gói ảnh bìa và tính ID ổn định từ mã game Y8. Giữ hai ID cũ của Animal Jigsaw Puzzle và Circuit 15 để shortcut 0.1.0 tiếp tục hoạt động. Mỗi game có cửa sổ riêng và dùng kích thước khung do Y8 công bố.

SQLite lưu game online đã chọn và tên, SHA-256 của shortcut do launcher tạo. Khi tên trên Desktop đã có người dùng, launcher chọn tên có hậu tố. Gỡ mục khỏi thư viện giữ lại tệp do người dùng thay thế. Game đã cài từ bản trước tiếp tục được nhận diện qua các tài nguyên đã xác minh trên máy.

Hợp đồng OpenAPI bổ sung các schema DesktopGameSource và DesktopDistribution cùng ví dụ cho Y8, AI, HTML5 và bốn trạng thái phân phối. Chỉ READY cung cấp phiên bản, số byte và SHA-256. Việc cấp link tải có thời hạn thuộc dịch vụ phân phối ở mốc tiếp theo. Schema đang chờ D1/D2 review. Thay đổi này không cần migration PostgreSQL.

Đã kiểm tra build NSIS x64, Clippy, test Rust với SQLite và Windows Shell Link thật, sinh và kiểm tra contract, lint, typecheck, bộ test web. Trên bản cài Windows, tìm Puppy Match, lưu, tạo shortcut và mở đúng iframe 800×600 từ trạng thái launcher đã đóng. Mở lại thư viện vẫn có game, gỡ mục xóa đúng shortcut. Shortcut cũ của Circuit 15 mở lại bản offline đã cài và bàn chơi nhận thao tác.
