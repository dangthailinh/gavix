# Tasks — HTML5/community

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Status |
|---|---|---|---|---|---|
| G01 | D2 | main #8 + Drive #7 | Migration/contract tích hợp | Nâng từ 005, không sửa initializer/checksum đã phát hành | VERIFIED; peer review pending: migration/contract checks |
| G02 | D2 | G01 | Library/review/comment/follow APIs | DB thật, ownership/CSRF/verification, phân trang, moderation/report | VERIFIED; peer review pending: PostgreSQL integration tests |
| G03 | D1 | G02 contract | Game detail/library/community UI vi/en | Trạng thái trống/lỗi, thao tác thật, responsive, accessible | VERIFIED; peer review pending: desktop/mobile + vi/en fixture QA |
| G04 | D2 | G01 | HTML5 extraction/publication | Hash đúng, chặn traversal/symlink/bomb, giới hạn đĩa, fail closed | VERIFIED; peer review pending: ZIP/publisher negative tests |
| G05 | D3 | G04 | Isolated gateway + compose | Không cookie platform, sandbox/CSP, thu hồi chặn request mới, caps | VERIFIED: CI 43353325560; D2/D3 review pending |
| G06 | D1 | G03,G05 | HTML5 player + Studio option | Click-to-play, stop/unmount, lỗi/retry, không chạy ZIP platform origin | VERIFIED; peer review pending: click/play/stop/revoke and host preflight QA |
| G07 | D3 | G02–G06 | CI/isolated acceptance | PostgreSQL, migration, security, gateway và backup/restore pass | VERIFIED: CI 43353325560; gate assets/outage kiểm trên PR head mới |
| G08 | D3 (review D1+D2) | G07 | Handoff + PR review | MD thay đổi/config/evidence/limitations, chưa deploy production | IN REVIEW: PR #9; handoff MD present |
