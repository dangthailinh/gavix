# GitHub Actions — chẩn đoán và khôi phục ngày 12/11/2026

Owner vận hành: **D3 `tranvinhmanhhung`**, phối hợp chủ repo `dangthailinh`.

## Đã khôi phục — full CI pass lúc 16:16 ngày 12/11/2026 (UTC+7)

Sau khi chủ repo báo đã xử lý lỗi tài khoản, đã đọc trạng thái job, từng step và log của [run 43189305673](https://github.com/dangthailinh/gavix/actions/runs/43189305673), chạy bằng `workflow_dispatch` trên main **`b95b6bcbcd4589a673f911b48e5dce6088833963`**. Job `quality` chạy từ 09:11:53 đến 09:15:59 UTC và kết thúc **success**; tất cả các step đều success.

| Gate | Bằng chứng từ run |
|---|---|
| OpenAPI | Schema valid, generated types không drift |
| Swagger UI JavaScript | 6 tests pass, 0 fail/skipped |
| Frontend | Lint, TypeScript, 2 unit tests và production build pass |
| Dependency audit | Không phát hiện vulnerability trong audit production tại thời điểm run |
| Backend/PostgreSQL | 39 tests, 0 failure/error/skipped; Maven BUILD SUCCESS |
| Container integration | Build và khởi động web/API/PostgreSQL/proxy thành công |
| HTTP smoke | Session/providers, CSRF/origin, CSP và các trang vi/en/account/Studio pass; cleanup success |

**TEAM08 hoàn tất** theo acceptance chạy full CI thật trên main. Không cần sửa workflow hoặc ứng dụng để khắc phục lỗi khởi tạo này; không tắt gate/test. Các run `startup_failure` cũ vẫn là lịch sử, không xóa hoặc coi chúng là kết quả của run mới.

Giới hạn: CI dùng fixture cho OAuth và provider thật vẫn chưa cấu hình. HTTP smoke không thay thế browser E2E có đăng nhập/live OAuth; staging HTTPS, restore, game ingestion/player và required status checks/branch protection vẫn cần nghiệm thu riêng. Run xanh này không phải bằng chứng đã deploy production. Các phần dưới giữ lịch sử trước khi khôi phục.

## Nguyên nhân đã xác minh lúc 15:41 ngày 12/11/2026 (UTC+7)

Mở [Actions của repository](https://github.com/dangthailinh/gavix/actions) bằng phiên trình duyệt của chủ repo thấy banner `billing-warning-banner`:

> Your account's billing is currently locked. Please update your payment information.

**Tại thời điểm 15:41, GitHub chặn thực thi Actions ở cấp tài khoản do billing lock.** Run khi đó trên main `b95b6bc`, [43182190144](https://github.com/dangthailinh/gavix/actions/runs/43182190144), kết thúc `startup_failure`, có **0 job**, không chạy checkout/build/test. Đây là nguyên nhân đã xác minh của việc workflow không khởi động; kết quả sau khi xử lý đã ghi ở mục khôi phục bên trên.

Đối chiếu API: repository `enabled=true`, `allowed_actions=all`; workflow `CI` ID `415587223` tại `.github/workflows/ci.yml` vẫn `active`. Các run lỗi tự động thuộc workflow tổng hợp ID `415579637`, path `BuildFailed`; không dùng tên rỗng hoặc path này làm bằng chứng file CI bị thiếu.

Chưa xác minh nguyên nhân sâu hơn của billing lock (khoản thanh toán, authorization hold hoặc tình trạng tài khoản). Không đọc/lưu thông tin thẻ, không thay payment method, budget, visibility hoặc quyền Actions. Không tiếp tục sửa YAML hay push probe để thử khi banner vẫn chặn tài khoản.

## Bằng chứng trước khi xác minh được banner

- Full workflow ở commit `6b701e8`: [run 43160845176](https://github.com/dangthailinh/gavix/actions/runs/43160845176) kết thúc `startup_failure`; không có job, check-run hoặc log test.
- Đổi cách lấy env cho cleanup ở `51e1be3` không khắc phục: [run 43161283884](https://github.com/dangthailinh/gavix/actions/runs/43161283884).
- Để tách khỏi code và dependency, tạm thay CI trên nhánh PR bằng workflow Ubuntu chỉ có một lệnh `echo`, không checkout/action/dependency/secrets. Probe `70b6fc3` cũng lỗi: [run 43161441006](https://github.com/dangthailinh/gavix/actions/runs/43161441006).
- API trả workflow ID `415579637`, name rỗng, path `BuildFailed`, state `deleted`. Rerun trả 403 “This workflow run cannot be retried”; log trả 404. Repository Actions đang enabled, allowed_actions=all. Cả full workflow và probe đều qua `actionlint 1.7.7`.
- **Đã khôi phục full workflow**, bỏ probe khỏi trạng thái cuối; thêm `workflow_dispatch` để chạy lại sau khi xử lý. Không vô hiệu hóa gate/test, không tạo check giả, không đổi repo sang public, không đổi billing hoặc tự đăng ký runner.

Ở lượt kiểm tra trước chỉ có dữ liệu API, chưa đủ bằng chứng phân biệt billing với lỗi dịch vụ/đăng ký workflow. Kết luận chưa rõ nguyên nhân đó được thay thế bởi banner đã đọc trực tiếp ở mục trên; giữ các run cũ làm lịch sử chẩn đoán.

## Runbook nếu lỗi billing lock tái diễn

1. Chủ repo tự mở **Settings → Billing & Licensing → Payment information** và xử lý thông báo theo [hướng dẫn mở khóa chính thức của GitHub](https://docs.github.com/en/billing/how-tos/troubleshooting/locked-account). Cập nhật phương thức thanh toán có thể kích hoạt authorization/charge; đây là thao tác chủ tài khoản thực hiện, không gửi thông tin thẻ/secret qua chat.
2. Nếu Billing không hiển thị subscription, balance hoặc vấn đề để xử lý, liên hệ GitHub Support yêu cầu kiểm tra billing lock, kèm repo, thời gian, banner, run ID và SHA ở trên. Không cần đổi repository sang public hoặc đăng ký gói trả phí chỉ để thử bỏ lỗi.
3. Sau khi banner billing lock hết, chạy `gh workflow run ci.yml --repo dangthailinh/gavix --ref main`, rồi `gh run list --repo dangthailinh/gavix --workflow ci.yml`. Chỉ ghi pass khi có đủ các bước contract, lint/typecheck/test/build, audit, PostgreSQL integration và container smoke thực sự chạy.
4. Ghi run URL, head SHA, kết quả vào change log; sau đó thống nhất required status checks/branch protection với chủ dự án.

## Căn cứ bàn giao source trước khi CI được khôi phục

35 backend tests PostgreSQL + FE lint/typecheck/2 tests/build + contract/audit + Docker Linux smoke + browser desktop/mobile đều pass local, xem [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md). Source được merge theo yêu cầu chủ dự án với giới hạn CI được ghi rõ; không có website hoặc DB production được triển khai. Mọi thử nghiệm dùng database local biệt lập.
