# Sửa redirect trang chủ sau Cloudflare Tunnel

- Vấn đề thực tế: `https://gavix.khanhlab.id.vn/` trả `Location: https://0.0.0.0:3000/vi`, khiến Edge báo `ERR_ADDRESS_INVALID`; `/vi` trực tiếp vẫn trả HTTP 200.
- Route `/` dùng `redirect("/vi")` của Next.js để giữ origin công khai. Không tin hostname do client gửi, không hardcode domain và giữ HTTP 307.
- Smoke test dùng chung cho cả stack local và cấu hình server kiểm tra Location tương đối, rồi theo redirect tới trang `/vi` có HTTP 200 trên cùng origin.
- Không đổi cấu hình secrets, database, migration hoặc tính năng đăng nhập. Giữ các thay đổi auth đã merge trong PR #8.
- Kiểm chứng: kết quả lint/typecheck/test/build và smoke container được ghi trong PR/CI của thay đổi này. Production chỉ cập nhật sau khi review và release workflow thành công.
