# AI game iframe CSP repair — 2026-11-17

## Observed failure

Edge DevTools reproduced the reported blank/blocked frames for Turbo Tails and IP, PLEASE on the live GAVIX site. Both public embed-policy requests returned 200 with the correct game origin, but the document CSP contained only `frame-src https://challenges.cloudflare.com`. Edge therefore blocked the game navigation before gameplay loaded.

The Home Server dashboard showed revision `7ef9bb22115e` deployed successfully at 14:05 local time with automatic deployment enabled. The prior assumption that this revision was not deployed was incorrect. The dashboard observation does not expose or verify the remote web container environment.

## Change

- Give the production web image the default `GAVIX_API_INTERNAL_URL=http://api:8080`. Home Server updates images while retaining its operator-owned Compose manifest; an older manifest may omit the environment setting recently added to repository Compose. Without it, the server-side policy request uses loopback and fails closed. Explicit deployment overrides still work.
- Detect an enforced `frame-src` violation for the active game's origin. Remove the blocked frame, show a localized reload message, and restore keyboard focus after React commits the Play button. Report-only violations, unrelated frames and image violations do not stop the game.
- Extend server smoke checks to inspect the runtime image default and compare actual document CSP against the public API for Turbo Tails/IP, PLEASE in both locales. Frostfall remains denied; catalog pages do not receive game origins.
- Add an explicit Edge channel option to the existing read-only browser QA collector.

No database migration, API contract, source-game code, author attribution or external website link changed. No wildcard frame policy or removal of author security headers is involved. Rollback is an application-image rollback; metadata remains unchanged.

## Verification

- Lint, TypeScript checking, 55 Vitest tests and OpenAPI generated-contract validation passed. The final production Docker image built successfully.
- Reproduced the deployment configuration difference with the same production image and real local API/database: removing the internal API environment produced Cloudflare-only CSP; the image default added the correct game origin. Saved evidence: `.local/ai-games-csp-fix/docker-before-after.json`.
- Real Docker/API CSP smoke passed for both locales and allowed/denied games. Saved output: `.local/ai-games-csp-fix/smoke-csp.log`.
- Direct Python Playwright with Edge checked desktop/mobile player layout, original cross-origin game rendering, interaction, fullscreen and Stop. IP, PLEASE reached its inspection desk; Turbo Tails mobile reached a running race (timer and speed changed). One initial desktop Turbo run recorded `ERR_NETWORK_IO_SUSPENDED`; a subsequent live Edge DevTools run loaded the race, with no CSP error and only a game-owned Three.js deprecation warning.
- Actual CSP-blocked Docker setup on desktop 1440×900 and mobile 390×844: error visible, iframe removed, misleading opened status absent, Play focus restored. Evidence: `.local/ai-games-csp-fix/negative-edge.json` and `blocked-{desktop,mobile}.png`.
- Hallmark, Taste and Impeccable guidance applied to the existing player. Impeccable detector returned no findings. Hallmark's component-only check cannot see the existing focus/active/disabled rules in `apps/web/src/app/styles/ai-games.css`; browser checks exercised those controls. No visual redesign was needed.

These checks establish the GAVIX document-policy fix and representative gameplay, not complete gameplay coverage for all 136 external games. Source-host failures and source-imposed embedding restrictions remain separate conditions.
