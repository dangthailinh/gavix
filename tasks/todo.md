# Tasks — HTML5/community

| ID | Owner | Dependency | Deliverable | Acceptance criteria | Status |
|---|---|---|---|---|---|
| G01 | D2 | main #8 + Drive #7 | Migration/contract tích hợp | Nâng từ 005, không sửa initializer/checksum đã phát hành | DONE: migration/contract checks |
| G02 | D2 | G01 | Library/review/comment/follow APIs | DB thật, ownership/CSRF/verification, phân trang, moderation/report | DONE: PostgreSQL integration tests |
| G03 | D1 | G02 contract | Game detail/library/community UI vi/en | Trạng thái trống/lỗi, thao tác thật, responsive, accessible | DONE: desktop/mobile + vi/en fixture QA |
| G04 | D2 | G01 | HTML5 extraction/publication | Hash đúng, chặn traversal/symlink/bomb, giới hạn đĩa, fail closed | DONE: ZIP/publisher negative tests |
| G05 | D3 | G04 | Isolated gateway + compose | Không cookie platform, sandbox/CSP, thu hồi chặn request mới, caps | VERIFYING: nginx -t pass; container smoke pending |
| G06 | D1 | G03,G05 | HTML5 player + Studio option | Click-to-play, stop/unmount, lỗi/retry, không chạy ZIP platform origin | DONE: click/play/stop/revoke and host preflight QA |
| G07 | D3 | G02–G06 | CI/isolated acceptance | PostgreSQL, migration, security, gateway và backup/restore pass | VERIFYING: CI container + restore checks |
| G08 | D1+D2+D3 | G07 | Handoff + PR review | MD thay đổi/config/evidence/limitations, chưa deploy production | IN REVIEW: PR #9; handoff MD present |
