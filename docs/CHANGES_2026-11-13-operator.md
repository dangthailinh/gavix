# Cấu hình worker Gavix đã đối chiếu trên server

- Trong lượt deploy đầu, Compose inspection bỏ qua tunnel thuộc profile `edge`, khiến worker từ chối plan đã đăng ký đủ năm service. Bổ sung yêu cầu `COMPOSE_PROFILES=edge` vào hướng dẫn environment của operator.
- API và worker sử dụng vault độc lập. Gavix được gắn với file environment do root quản lý; worker không giải mã hoặc trộn secrets do API gửi. Bản sửa worker nằm trong release Home Server, không thay repo Phê Phim.
- Đã kiểm chứng trên server: ba image Gavix chạy bằng digest của commit `c65ba5b`; database riêng, role không superuser, không mở host port; Access service-token health trả 200; backup restore đạt trên database tạm. URL `/` có lỗi redirect đã được sửa trong PR #10, đang chờ image mới triển khai tại thời điểm ghi tài liệu này.
- Kiểm thử worker Linux: 74 pass. Rehearsal riêng tạo lỗi health thật, rollback ba service về bộ image trước và giữ nguyên database/container sentinel; các tài nguyên kiểm thử đã dọn đúng phạm vi.
- PR này chỉ sửa tài liệu. Sau khi bản sửa redirect đạt nghiệm thu, có thể dùng release của commit tài liệu này làm thay đổi có kiểm soát để chứng minh scheduler tự deploy commit mới; không coi việc merge tài liệu là bằng chứng auto deploy đã thành công.
