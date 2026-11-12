# GitHub Actions — lỗi khởi tạo ngày 12/11/2026

Owner tiếp theo: **D3 `tranvinhmanhhung`**, phối hợp chủ repo `dangthailinh`. Đây là bằng chứng kiểm tra, không phải xác nhận CI đã pass.

## Kết quả quan sát

- Full workflow ở commit `6b701e8`: [run 43160845176](https://github.com/dangthailinh/gavix/actions/runs/43160845176) kết thúc `startup_failure`; không có job, check-run hoặc log test.
- Đổi cách lấy env cho cleanup ở `51e1be3` không khắc phục: [run 43161283884](https://github.com/dangthailinh/gavix/actions/runs/43161283884).
- Để tách khỏi code và dependency, tạm thay CI trên nhánh PR bằng workflow Ubuntu chỉ có một lệnh `echo`, không checkout/action/dependency/secrets. Probe `70b6fc3` cũng lỗi: [run 43161441006](https://github.com/dangthailinh/gavix/actions/runs/43161441006).
- API trả workflow ID `415579637`, name rỗng, path `BuildFailed`, state `deleted`. Rerun trả 403 “This workflow run cannot be retried”; log trả 404. Repository Actions đang enabled, allowed_actions=all. Cả full workflow và probe đều qua `actionlint 1.7.7`.
- **Đã khôi phục full workflow**, bỏ probe khỏi trạng thái cuối; thêm `workflow_dispatch` để chạy lại sau khi xử lý. Không vô hiệu hóa gate/test, không tạo check giả, không đổi repo sang public, không đổi billing hoặc tự đăng ký runner.

Chưa đủ bằng chứng để kết luận account bị khóa billing hay lỗi dịch vụ/đăng ký workflow. Một số báo cáo cùng triệu chứng có nguyên nhân khác nhau; không sửa YAML ngẫu nhiên hoặc xóa history để che trạng thái.

## Cách tiếp tục

1. Chủ repo đọc thông báo tại Actions và Settings → Billing/usage/account status; không gửi thông tin thẻ/secret qua chat. GitHub có thể chặn usage private repo khi hết hạn mức mà không có payment method hợp lệ, nhưng đây chỉ là một khả năng cần kiểm chứng, không phải chẩn đoán tài khoản này. [Tài liệu GitHub](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
2. Nếu không có thông báo tài khoản, liên hệ GitHub Support kèm repo, thời gian, run/workflow ID, SHA và probe 0 job ở trên. Không tự thay quota/thanh toán hoặc visibility để thử.
3. Khi Actions nhận workflow trên main, chạy `gh workflow run ci.yml --ref main`, rồi `gh run list --workflow ci.yml`. Chỉ ghi pass khi có đủ các bước contract, lint/typecheck/test/build, audit, PostgreSQL integration và container smoke thực sự chạy.
4. Ghi run URL, head SHA, kết quả vào change log; sau đó thống nhất required status checks/branch protection với chủ dự án.

## Căn cứ bàn giao source hiện tại

35 backend tests PostgreSQL + FE lint/typecheck/2 tests/build + contract/audit + Docker Linux smoke + browser desktop/mobile đều pass local, xem [CHANGES_2026-11-12.md](CHANGES_2026-11-12.md). Source được merge theo yêu cầu chủ dự án với giới hạn CI được ghi rõ; không có website hoặc DB production được triển khai. Mọi thử nghiệm dùng database local biệt lập.
