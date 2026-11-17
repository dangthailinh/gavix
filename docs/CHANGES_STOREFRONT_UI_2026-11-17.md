# Storefront UI refresh — 2026-11-17

The homepage and AI catalog now lead with real game artwork and a manually selected spotlight. The shared navigation is smaller, the homepage opens in grid view, and mobile filters and game selections use compact controls. Existing catalog, creator and player links remain available.

## Behavior

- The spotlight uses existing discovery/AI APIs, including honest loading, empty and retry states. It does not load a game iframe.
- Searching from an AI game page stays in the AI catalog. Changing its URL resets request and filter state; aborted requests cannot replace a newer result.
- Homepage list/grid choices and filters survive URL navigation. Grid is the default; explicit `view=list` is retained.
- The original GAVIX logo, vi/en translations, image URL allowlist, authentication and iframe policy are preserved. No API, database, environment or dependency changes.

## Verification

- After integration with current main, `pnpm lint`, `pnpm typecheck`, `pnpm test` (53 tests / 15 files), `pnpm contracts:check`, and `pnpm build` passed.
- Existing Edge window: desktop spotlight selection and AI search, mobile layouts at 390px and 320px, mobile menu, homepage card grid, and simulated API 503 followed by successful Retry.
- Local visual QA used a loopback fixture generated from the repository's reviewed 136-game metadata snapshot. No mock login or fixture is included in the application or release.
- Independent automated code review identified a shared mobile image-sizing regression. Fixed by preserving full-width defaults and specifying smaller sizes only on the two-column AI cards.
- Production verification remains a release-time step: successful main image workflow, Home Server running SHA, and authenticated live browser checks. Local checks alone are not deployment evidence.

## Release and rollback

Use the existing verified-image pipeline and Home Server deployment workflow. This UI change requires no migration or configuration change. The branch integrates the current `main` creator/player corrections, including author credit and removal of publisher selection from the public filter form. If application checks fail, use the previous verified application image set; preserve the database and Cloudflare tunnel. Baseline source before this release: `e7ef4f80791a81342118741cee24db581c1e8524`; confirm the actual running baseline in Home Server before any manual rollback.
