# GAVIX — Thiết kế trải nghiệm và giao diện

Trạng thái: brief giao D1, chưa có mockup hoặc frontend implementation. Mục tiêu là sản phẩm game thực dụng, dễ tìm và chơi, có chiều sâu cho creator.

## 1. Hướng thiết kế

Lấy cảm hứng từ cửa hàng game Steam/Epic: nền tối nhiều lớp, artwork nổi bật, navigation ổn định, metadata hữu ích, thư viện cá nhân. Mượn tính gần gũi của itch.io cho creator và khả năng khám phá cộng đồng của Roblox. Không sao chép pixel hay asset; không biến trang chủ thành landing page marketing với slogan khổng lồ.

Token đề xuất để mock: background `#0B1018`, surface `#151D2A`, elevated `#202C3D`, primary cyan `#48C9F8`, text `#F3F6FA`, muted `#A8B6C8`. Màu chỉ là điểm khởi đầu; D1 phải đo contrast trước chốt. Font Inter/Noto Sans hoặc system font có đủ tiếng Việt, self-host nếu sử dụng font ngoài. Spacing4/8/12/16/24/32, radius8–12, motion120–180 ms và tôn trọng reduced-motion.

Card game có artwork16: 9, tên, creator, tag, rating kèm số đánh giá và nhãn điều khiển. Không tự chạy video/audio trong grid. Khu featured tối đa một vùng ở đầu trang, ưu tiên grid nhiều game bên dưới. Không dùng nhãn “Free” như khuyến mại giả vì toàn MVP miễn phí.

## 2. Information architecture

```text
/[locale]                       Khám phá
/[locale]/games                 Search/filter/catalog
/[locale]/games/[slug]          Trang game
/[locale]/play/[gameId]         Player shell
/[locale]/creators/[handle]     Profile creator + games + follow
/[locale]/library              Thư viện riêng
/[locale]/following            Creator đang theo dõi
/[locale]/auth/*               Login/register/verify/reset
/[locale]/settings             Profile và ngôn ngữ
/[locale]/studio               Dashboard creator
/[locale]/studio/games/[id]    Draft/versions/releases
/[locale]/moderation           Queue release/reports (MFA)
```

Navigation desktop: logo, Khám phá, Thư viện, ô tìm kiếm, locale, account; Creator Studio chỉ khi có quyền. Mobile: search rõ ở đầu, menu gọn, bộ lọc drawer; không ép bảng desktop vào màn nhỏ.

## 3. Màn hình và nội dung bắt buộc

| Màn hình | Thành phần | Trạng thái bắt buộc |
|---|---|---|
| Discover/catalog | Featured, mới phát hành, grid, search debounce300 ms, filter tag/genre, sort | Loading skeleton, empty, no result, network error/retry, query trên URL |
| Game detail | Artwork, title, creator, Play CTA, thêm library, screenshots, mô tả, version/changelog, control/language, AI label, review/comment/report | Không có bản playable, suspended/withdrawn, thiếu ảnh, chưa có đánh giá |
| Player | Viewport game chiếm phần lớn màn hình; thanh gọn chứa back/fullscreen/restart/stop/report | Loading, mềm timeout15s, lỗi mạng, unavailable, chưa hỗ trợ touch, âm thanh sau click |
| Library | Game đã lưu, filter tên đơn giản, mở current release | Empty onboarding, unavailable tombstone, remove idempotent |
| Creator profile | Bio, game grid, follow/unfollow | Creator không có game, self profile không self-follow |
| Studio dashboard | Game list và status, quota used/reserved, tạo game | Chưa được cấp creator, quota cạn, upload lỗi, review chờ |
| Game editor | Form vi/en, cover/screenshots, tags, input support, preview metadata | Unsaved changes, field validation, stale ETag412, asset processing |
| Upload/version | Hướng dẫn ZIP, dropzone, byte progress, cancel/retry, timeline scan | Không hỗ trợ file, expired URL, quota, processing/rejected/failed |
| Release | Chọn READY version, snapshot, submit, trạng thái moderation, publish/withdraw | Draft mới khác live; rejection reason; pending publication; stale snapshot |
| Moderation | Queue sortable, scan summary, sandbox preview, snapshot, approve/reject/reason | Không tự duyệt, scan lỗi, report duplicate, revoke pending |

## 4. Wireframe thông tin

```text
DESKTOP GAME DETAIL
[GAVIX] [Khám phá] [Thư viện] [Tìm game........] [VI/EN] [Tài khoản]
[Screenshot / gallery........................] [Tên game          ]
[............................................] [Creator + follow  ]
[............................................] [Chơi ngay         ]
[............................................] [Thêm vào thư viện ]
[Mô tả | Phiên bản | Đánh giá]                  [Tags, controls, AI ]
[Nội dung và changelog.........................] [Báo cáo           ]
[Review + comment list........................]

PLAYER
[← Trang game] [Tên ngắn]                    [Fullscreen] [Dừng] [⋯]
[                                                                  ]
[                       GAME VIEWPORT                              ]
[                                                                  ]
[Điều khiển: WASD / chạm]                    [Trạng thái kết nối]
```

Player không chèn chữ quảng cáo hay panel lớn che game. Đây là brief giao diện, không tạo mô phỏng/scene3D trong bước lập kế hoạch.

## 5. Upload/release UX chi tiết

Hiển thị hai tiến độ khác nhau: truyền file dựa trên bytes và xử lý server dựa trên state; không giả progress scan thành100%. Sau upload hoàn tất có thể rời trang; dashboard đọc state từ server. Poll2s ban đầu, 5s khi lâu, 15s khi background; backoff khi429/503, dừng khi terminal. Không dùng WebSocket trong MVP.

Trước publish cho thấy tên version, snapshot ngôn ngữ, ảnh và trạng thái approved. UI không cho publish chỉ vì scan READY. Withdraw mô tả rõ “ngừng phục vụ yêu cầu mới; người đã tải game có thể vẫn giữ bản sao”; khi backend chưa xác nhận edge disabled, hiện đang xử lý.

Lỗi413/415/422 có hướng sửa cụ thể. Lỗi signature/network upload yêu cầu xác minh completion trước upload lại. Không hiện tên bucket, stacktrace, token hay engine nội bộ với người dùng thông thường.

## 6. Internationalization và accessibility

- Locale path `/vi`, `/en`; cookie locale chỉ là preference, account preference lưu server. Đổi locale giữ game/filter/page hiện tại.
- UI message keys theo feature; validation/error dùng `code + params`; không ghép câu từ nhiều string, hỗ trợ plural/interpolation. Ngày/giờ/number dùng Intl; lưu UTC, hiển thị timezone người dùng.
- Metadata fallback: locale yêu cầu → defaultLocale của game. Ghi nhãn ngôn ngữ nội dung nếu khác UI. Không tự dịch user content; raw error không thay thế bản dịch.
- Các trang public có canonical, hreflang, title/description và OG image chuẩn hóa. Không index studio/library/moderation/preview; sitemap chỉ current public releases. Search state không làm sinh vô hạn trang index.
- Mục tiêu WCAG2.2 AA cho platform UI: keyboard/focus rõ, label form, error liên kết field, dialog focus-trap đúng, live region cho upload status, contrast4.5: 1 văn bản thường. Game UGC tự chịu khả năng accessibility, platform có label/control info và báo cáo.
- Test viewport360 px, 768 px, 1440 px, text zoom200%, bàn phím và screen reader smoke. Không chỉ dùng màu truyền đạt trạng thái.

## 7. Deliverable D1

P0: user flow + wireframe cho discover/detail/studio/player và trạng thái lỗi; P1: design tokens/components + locale shell; từng phase: mock API fixture theo contract, screens đủ loading/empty/error/permission, integration thật và bằng chứng visual/browser. Không phải xây một design system riêng trước khi có màn hình dùng nó.
