# Authorization: cấp ADMIN qua công cụ vận hành

- Thêm `scripts/grant_admin.py`: preview mặc định, cấp ADMIN cho tài khoản ACTIVE có email đã xác minh, batch atomic, bảo toàn role và thu hồi session cũ bằng version + xóa session.
- Không thêm API tự cấp quyền, không đổi frontend, schema hoặc contract; sử dụng RBAC hiện có.
- Thêm kiểm thử PostgreSQL thật cho rollback, email không hợp lệ, tính lặp an toàn, cấp đồng thời và giới hạn tài khoản được tác động. CI chạy các kiểm thử này trên container riêng.
- Thêm kiểm thử API về USER/ADMIN, đăng nhập lại khi đổi quyền, session ADMIN 15 phút và thu hồi quyền.
- Hướng dẫn vận hành và kiểm tra: [ADMIN_ACCESS.md](ADMIN_ACCESS.md).

Không có migration hay cấu hình ứng dụng mới. Không cần deploy ứng dụng để cấp role cho tài khoản có sẵn. Nhánh này không tự merge main hoặc triển khai production.

## Bằng chứng kiểm thử local

- `GAVIX_ADMIN_INTEGRATION=1 python -B -m unittest discover -s scripts/tests -v`: 12 tests pass, bao gồm PostgreSQL 18.6 cô lập.
- `mvnw.cmd --batch-mode --no-transfer-progress -Dtest=BackendApplicationTests test`: 19 tests pass, không có failure/error/skip.
- Kiểm thử API sử dụng session thật qua MockMvc với database Testcontainers; không phải bằng chứng đăng nhập OAuth live.
