# Toàn màn hình cho các khung chơi GAVIX

Game AI, demo Y8 và game HTML5 cộng đồng dùng chung thanh điều khiển. Khi vào toàn màn hình, người chơi chạm vạch ở giữa mép trên, kéo xuống hoặc dùng bàn phím để mở thanh. Thanh tự ẩn sau 3 giây khi người chơi rời các nút. Trang Y8 ẩn hướng dẫn và liên kết nhà cung cấp khi toàn màn hình, căn giữa game và giữ tỉ lệ gốc cả khi phóng lớn.

Đã chạy lint, typecheck, 55 bài test web và production build. Trên Edge với Animal Jigsaw Puzzle, đo được khung game cao bằng vùng toàn màn hình, thanh điều khiển và hướng dẫn có chiều cao bằng 0 khi ẩn. Đã kiểm tra kéo hiện thanh, tự ẩn và thoát về trang thường.

Bản phát hành chỉ thay đổi frontend. Có thể quay về bộ image của commit 5a5e65e mà không cần đổi cấu hình hoặc dữ liệu.
