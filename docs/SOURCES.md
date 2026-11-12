# GAVIX — Nguồn chính thức và phạm vi xác minh

Đối chiếu ngày **12/11/2026**. Chỉ dùng tài liệu nhà cung cấp/chuẩn/OWASP cho quyết định kỹ thuật. Số giới hạn MVP, SLO, topology, ngân sách VM và lịch là đề xuất của dự án, không phải cam kết của các nguồn dưới đây.

| Nguồn | Điểm đã đối chiếu | Tài liệu GAVIX sử dụng |
|---|---|---|
| [Cloudflare R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/) | URL có quyền giới hạn operation/object/expiry; dùng S3 domain | ARCHITECTURE/API/SECURITY |
| [Cloudflare R2 CORS](https://developers.cloudflare.com/r2/buckets/cors/) | Upload qua browser cần policy và exposed headers phù hợp | API; spike P0 |
| [R2 upload objects](https://developers.cloudflare.com/r2/objects/upload-objects/) | Single PUT vs multipart, resumability và kích thước part | ADR-004; multipart ngoài MVP |
| [R2 conditional operations](https://developers.cloudflare.com/r2/api/s3/conditional-operations/) | Conditional PutObject/CompleteMultipartUpload và semantics atomic | Upload immutable và control CAS |
| [R2 consistency](https://developers.cloudflare.com/r2/reference/consistency/) | Strong consistency object operation; IAM có độ trễ khác | Gateway control, không suy cache luôn mới |
| [R2 pricing](https://developers.cloudflare.com/r2/pricing/) | Standard storage/operations/free tier/egress/rounding | OPERATIONS |
| [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) | Request/CPU/base subscription và free allowances | OPERATIONS |
| [Workers runtime Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/) | Cache theo data center, delete local, khác Workers Caching | Gate-before-cache; không cam kết purge toàn cầu từ cache.delete |
| [Workers routes](https://developers.cloudflare.com/workers/configuration/routing/routes/) | Wildcard route và precedence | Domain provisioning spike |
| [Cloudflare Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) | Backend cần xác minh JWT Access, không tin header trần | Admin perimeter |
| [MDN iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe) | Sandbox tokens, same-origin warning và hạn chế navigation | HTML5 isolation |
| [MDN CSP sandbox](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox) | Sandbox áp dụng bằng HTTP header, bảo vệ URL trực tiếp | Game/preview headers |
| [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) | Nhiều lớp validate, quarantine/scan, giới hạn sau giải nén | Ingestion threat model |
| [Spring Boot requirements](https://docs.spring.io/spring-boot/system-requirements.html) | Java/build tool compatibility, trang tại lần đọc hiển thị4.1.2 | Pin version ở P0; không tự nâng latest |
| [Spring Session JDBC](https://docs.spring.io/spring-session/reference/configuration/jdbc.html) | Session lưu JDBC và schema của thư viện | Identity, chưa cần Redis |
| [Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting) | Deploy Node/container và cần chủ động thiết kế cache | Web runtime/cache plan |
| [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html) | SKIP LOCKED phù hợp queue-like consumer, không general consistent query | Durable jobs |

## Phân biệt bằng chứng và suy luận

Đã xác minh: workspace ban đầu trống; chưa có Git repo; đọc các nguồn trên để kiểm tra capability/pricing. Các link dựa trên tài liệu hiện hành, có thể thay đổi khi triển khai. Cần pin phiên bản/provider config và kiểm tra lại P0.

Chưa xác minh bằng runtime: R2 account cụ thể, domain/TLS wildcard thuộc người dùng, CORS/conditional header qua browser/SDK đã chọn, signed upload byte cap, CSP tương thích corpus, preview token host, cache revoke deadline nhiều POP, performance, restoration và hóa đơn thực. Đây là task/spike có acceptance criteria trong TASKS, không đánh dấu PASS bằng việc trích tài liệu.

Không có báo giá VPS/email/managed DB cụ thể; các khoảng trong OPERATIONS là budget envelope nội bộ. Không có kết luận pháp lý về tuổi, privacy hay bản quyền; chủ sản phẩm phải xác nhận chính sách và thị trường trước public beta.
