# GAVIX — Achievements, XP, badges and playtime

Owner D2: backend, migration, server SDK. D1: profile/Studio UI and contract review. D3: CI, secrets and deployment review. Canonical contract: `packages/api-contract/openapi.yaml` 0.8.1. All paths below start with `/api/v1`.

Current scope (15/11/2026): the owner deferred PC progression. Only HTML5 games played on the GAVIX website record playtime, achievements, XP and badges. Downloading PC games remains available. PC catalog edits, new keys, player links and ingestion return `403 PROGRESSION_WEB_ONLY`. Existing keys/sessions may still be revoked by their owner. Historical records are retained; PC metrics and badges are excluded from profile totals/lists/showcase. No schema migration or data deletion is needed for this scope change.

## Product rules

- A game owner configures up to 100 achievement definitions in Studio. Stable key (`FIRST_WIN`), title, description, target, hidden flag, XP and source are required. `GAME_EVENT` accepts progress only from the trusted game server. `PLAYTIME` uses platform-observed seconds; server events cannot update it.
- XP is a multiple of 5, from 5 to 200. Publication requires exactly 1,000 XP and a currently published game. Conditions, XP and keys become immutable after publication. Pause ingestion without deleting history; a later content expansion/versioning scheme is outside this slice.
- XP tiers: bronze 5–45, silver 50–95, gold 100–200. Completing the entire published set awards one completion badge and 250 bonus XP. A badge can be selected for the profile showcase. Retry and concurrent requests never duplicate unlocks, XP or badges.
- GAVIX level is `floor(total XP / 1000) + 1`. At 0 XP the account is level 1. XP is derived from unique earned achievements and completion badges, not accepted from clients. Playtime alone gives no XP; a creator can explicitly define a PLAYTIME achievement.
- Only currently published HTML5 games with active creators contribute to public lists/totals. Withdrawing a game hides its metrics without deleting earned records. Re-publication as HTML5 restores those records. Secret achievement titles, descriptions, keys and progress are hidden until unlocked; tiers/XP remain public catalog metadata.
- Separate `progressionVisibility` and `playtimeVisibility` default to `PRIVATE` for old and new accounts. Both obey outer profile privacy, friends, blocks and moderation. Private values are `null`, never fabricated zero. Profile capability is now `progression=true`. The embedded summary is null if neither section is visible.

Official references visited: [Steam achievements/statistics](https://partner.steamgames.com/doc/features/achievements), [Steam badges](https://steamcommunity.com/tradingcards/faq/), [Epic achievement tiers](https://store.epicgames.com/en-US/news/epic-games-achievements-are-launching-next-week), [Epic profile progress](https://store.epicgames.com/en-US/news/the-epic-games-store-my-achievements-update). UI combines Steam's game rows and badge showcase with Epic's XP summary, tiers and per-game achievement details. These are GAVIX APIs, not integration with Steamworks or Epic EOS. Epic's profile article returned a browser security challenge; indexed official content and the other official pages were readable, no challenge bypass or personal login was used.

## API map

| Path | Method | Behavior |
|---|---|---|
| `/profiles/{user}/progression` | GET | Privacy-filtered XP/level/unlocks/completion/playtime summary |
| `/profiles/{user}/progression/games` | GET | Cursor page, default 20 / max 50; eligible data filtered before paging |
| `/profiles/{user}/progression/games/{game}/achievements` | GET | Up to 100 definitions with player progress and hidden details redacted |
| `/profiles/{user}/badges` | GET | Cursor page of earned completion badges |
| `/games/{game}/achievements` | GET | Published catalog, no player data |
| `/me/featured-badge` | PUT | `{badgeId}` or null; only owned eligible badge, shared profile If-Match |
| `/me/profile-settings` | GET/PATCH | Existing settings plus progression/playtime privacy and selected badge ID |
| `/me/play-sessions` | GET/POST | Active session list / start authenticated HTML5 with `{gameId,clientRequestId}` |
| `/me/play-sessions/{id}/heartbeat` | POST | `{sequence,paused}`; principal and browser-session bound |
| `/me/play-sessions/{id}` | DELETE | Owner can stop web or server session |
| `/games/{game}/play-link` | POST | One-use, 5-minute code for an existing live HTML5 WEB session; no code needed for playtime |
| `/studio/games/{game}/progression` | GET/PUT/PATCH | Owner catalog / draft replacement / `{enabled}` |
| `/studio/games/{game}/progression/publish` | POST | Publish and freeze complete catalog |
| `/studio/games/{game}/progression/server-key` | POST/DELETE | Generate/rotate one-time secret / revoke; catalog If-Match |
| `/game-services/sessions` | POST | Server attaches event credentials to the existing WEB session; never creates a new clock |
| `/game-services/heartbeat` | POST | Deferred; records no time, returns 409 for WEB and 403 for legacy standalone sessions |
| `/game-services/events` | POST | `{sessionToken,eventId,achievementKey,value}` absolute monotonic progress |
| `/game-services/end` | POST | `{sessionToken}` closes the session |

All viewer-dependent responses are `Cache-Control: no-store`. Browser writes retain platform Origin + CSRF. Profile edits share `users.lock_version` (428 missing / 412 stale). Studio catalog uses its own version and quoted If-Match. Public DTOs exclude email, roles, credentials and session IDs.

## HTML5 tracking

The existing sandbox remains `allow-scripts`, on the configured separate game host; no `allow-same-origin`, no game-origin secrets and no client-provided XP. Guest play remains available, but only ACTIVE verified accounts can record progress.

GAVIX starts a browser-bound session after the playable iframe starts. The platform sends a heartbeat every 30s and on visibility changes. Time is server-clock elapsed between sequential heartbeats. Hidden tabs pause; resuming credits no hidden interval. Gaps greater than 90s credit zero, no offline backfill. Maximum session lifetime is 4 hours. One active session per account prevents overlapping clocks; stale sessions can be reclaimed after 90s. End does not credit a final unverified gap, so up to one heartbeat interval can be unrecorded.

The total is measured in milliseconds, exposed as seconds. Daily UTC buckets split across midnight. “Last 14 days” means the current UTC date and previous 13 dates, not a rolling exact 336-hour interval.

For HTML5 game-server achievements, first start the web game, then create a player code and pass it through the game's own authenticated connection. Exchange attaches server-event credentials to the existing WEB session. Its time remains browser-managed; a server heartbeat returns `409 WEB_SESSION_MANAGED`. It never creates a second clock. Creating a code or exchanging it without a live WEB session returns `409 WEB_PLAY_SESSION_REQUIRED`. If the web session ends between these requests, exchange fails without consuming the code.

The browser's opaque internal Spring Session reference is checked before accepting attached server events. Logout, session expiry and account auth-version revocation invalidate those credentials. Legacy standalone SERVER sessions cannot submit events or time, including for an HTML5 game. Their owner can end them in profile settings.

This measures active platform sessions, not anti-cheat proof that a person is continuously playing. No OS process surveillance, offline PC time import, heartbeat values from an untrusted iframe or automatic Steam/Epic account import is implemented.

## Trusted HTML5 game-server SDK

The dependency-free Node 24 SDK lives in `sdk/game-server/gavix.mjs`; TypeScript declarations derive DTOs from the canonical generated contract. An HTML5 game requiring verified in-game achievements sends the GAVIX link code to **its trusted game server** over an authenticated TLS connection. That server may use the SDK or the documented JSON HTTP protocol. Never include the game server key in browser JavaScript. PC/Unity/Unreal integration is deferred. Games with only PLAYTIME achievements need no game-server integration: the platform awards their published milestones from browser session time.

1. In Studio, save/publish the catalog and create a server key. The `gvx_...` value is shown once; store it in your server secret manager/environment. Only SHA-256 hashes are stored by GAVIX. Rotation invalidates prior keys and server tokens, without erasing earned progress.
2. Player signs in on GAVIX and starts the HTML5 game. If the game requests an achievement link, expand **Connect game progress** and create a code. The code expires in 5 minutes and can be consumed once. No API accepts an arbitrary player ID as authorization. Tracking playtime does not require this step.
3. Your server exchanges the code with `Authorization: Bearer <key>`. Do not send Origin or Cookie headers: `/game-services/**` uses a separate stateless security chain and rejects browser credentials. Server routes never weaken CSRF on session routes.
4. Keep `sessionToken` on the server, associated with your authenticated player. The browser controls heartbeats and pause/disconnect handling. This server may submit verified achievement events only while that WEB session remains active. A player can stop the session in GAVIX profile settings.
5. When your game server validates an achievement condition, persist a UUID event ID and send the absolute value. Retry exactly the same event ID/key/value after a transport error. Different content with a reused ID returns 409. Lower values do not roll progress back.

```js
import { GavixGameServer } from './sdk/game-server/gavix.mjs';
const gavix = new GavixGameServer({
  origin: process.env.GAVIX_ORIGIN,
  serverKey: process.env.GAVIX_GAME_SERVER_KEY,
});
const { sessionToken, session } = await gavix.exchange(playerSuppliedCode);
// Must attach to the existing browser clock; server heartbeat is disabled.
if (session.channel !== 'WEB') throw new Error('Expected a GAVIX browser session');
// After SERVER validates the condition, persist eventId before sending:
await gavix.progress(sessionToken, {
  eventId: persistedEvent.id, achievementKey: 'FIRST_WIN', value: 1,
});
await gavix.end(sessionToken);
```

Exchange is intentionally single-use. If its successful response is lost, obtain a new player code; do not assume the old code is reusable. SDK does not blindly retry or log credentials. Browser heartbeat retries reuse the same sequence; server event retries reuse the same persistent event ID. Handle 401 (key/token/account revoked), 403 (account/catalog/PC restrictions), 409 (missing WEB session, ended/inactive/version/sequence conflict), 429 (wait Retry-After) and 503 (retry with same identity). The SDK heartbeat method remains deprecated for compatibility and does not record time.

`node sdk/game-server/example.mjs` demonstrates attachment/end with environment-supplied credentials and an already running WEB session. It does not fabricate achievement events. `node --test sdk/game-server/gavix.test.mjs` verifies transport/security/retry behavior. `scripts/progression-http-qa.mjs` is an explicit opt-in HTML5 harness test against disposable local users only.

## Migration, operations and rollback

`V202611150001__game_progression.sql` is additive in `db/upgrade`. It adds privacy/showcase fields, catalog/definition tables, one-time grants, play sessions, stats/day buckets, achievement progress/events and completion badges. PK/FK/check/unique constraints enforce account/game ownership links, one live clock, unique events and awards; cursor/FK indexes support reads. No initializer or previously shared migration is modified. Both initializer histories are tested.

Catalog operations lock the game catalog; ingestion takes a shared catalog lock before the player row lock. Player writes serialize progress/time/awards; key rotation obtains the exclusive catalog lock. XP is derived, not incremented by a client-supplied number. Keep the existing single-backend limiter constraint; use a shared limiter before scaling replicas.

No new production secret is required to boot. Per-game keys are created only by verified game owners. No local development DB migration or service restart is performed while the user-requested local stack is off. Before deploying elsewhere, follow `MIGRATIONS.md` backup/restore rehearsal. Application rollback keeps tables and earned data; do not drop tables, repair Flyway or erase event history. Block progression/server-ingestion routes during rollback to a version without their policy. No production deployment is implied by merge or CI image publication.

Current verification evidence and outstanding limits are recorded in `CHANGES_PROGRESSION_WEB_ONLY_2026-11-15.md`; the earlier cross-platform implementation history is in `CHANGES_PROGRESSION_2026-11-15.md`.
