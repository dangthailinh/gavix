// Opt-in, disposable ProfileBrowserHarness only. Never run against development/production users.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { GavixGameServer } from "../sdk/game-server/gavix.mjs";
if (process.env.GAVIX_PROFILE_BROWSER_QA !== "1") throw new Error("Opt in with GAVIX_PROFILE_BROWSER_QA=1");
const runtime = JSON.parse(await readFile(new URL("../.local/profile-ui-real/runtime.json", import.meta.url), "utf8"));
assert(Number.isInteger(runtime.port) && runtime.port > 1024);
const origin = `http://127.0.0.1:${runtime.port}`, browserOrigin = process.env.GAVIX_QA_ORIGIN ?? "http://127.0.0.1:3000";
function browser() {
  const cookies = new Map();
  async function raw(path, method = "GET", body, headers = {}) {
    const response = await fetch(origin + "/api/v1" + path, { method, headers: { Origin: browserOrigin, Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "), ...(body ? { "Content-Type": "application/json" } : {}), ...headers }, ...(body ? { body: JSON.stringify(body) } : {}) });
    for (const cookie of response.headers.getSetCookie()) { const [pair] = cookie.split(";"); const at = pair.indexOf("="); cookies.set(pair.slice(0, at), pair.slice(at + 1)); }
    return response;
  }
  async function call(path, method = "GET", body, headers = {}) {
    if (method !== "GET") { const csrf = await (await raw("/auth/csrf")).json(); headers = { ...headers, [csrf.headerName]: csrf.token }; }
    const response = await raw(path, method, body, headers);
    assert(response.ok, `${method} ${path}: ${response.status}`);
    assert.equal(response.headers.get("cache-control"), "no-store");
    return response.status === 204 ? undefined : response.json();
  }
  return { call, login: handle => call("/auth/sessions", "POST", { email: handle + "@example.test", password: runtime.password }, { "X-Turnstile-Token": crypto.randomUUID() }) };
}
const creator = browser(), player = browser();await creator.login("minh_an");await player.login("lan_anh");
const game = runtime.games[2], path = `/studio/games/${game}/progression`;
let catalog = await creator.call(path);
const match = () => ({ "If-Match": `"${catalog.version}"` });
if (!catalog.publishedAt) {
  catalog = await creator.call(path, "PUT", { achievements: Array.from({ length: 5 }, (_, i) => ({ key: `SDK_WIN_${i}`, title: `SDK goal ${i}`, description: "Verified disposable fixture goal", xp: 200, target: 1, rule: "GAME_EVENT", hidden: i === 4 })) }, match());
  catalog = await creator.call(path + "/publish", "POST", undefined, match());
}
const key = await creator.call(path + "/server-key", "POST", undefined, match());
const web = await player.call("/me/play-sessions", "POST", { gameId: game, clientRequestId: crypto.randomUUID() });
const link = await player.call(`/games/${game}/play-link`, "POST");
const sdk = new GavixGameServer({ origin, serverKey: key.secret });
const session = await sdk.exchange(link.code);
assert.equal(session.session.gameId, game);assert.equal(session.session.channel, "WEB");
await new Promise(resolve => setTimeout(resolve, 1100));
await assert.rejects(sdk.heartbeat(session.sessionToken, 1), error => error.status === 409);
const heartbeat = await player.call(`/me/play-sessions/${web.id}/heartbeat`, "POST", { sequence: 1, paused: false });assert(heartbeat.playedSeconds >= 1);
assert.equal((await player.call(`/me/play-sessions/${web.id}/heartbeat`, "POST", { sequence: 1, paused: false })).playedSeconds, heartbeat.playedSeconds);
for (let i = 0; i < 5; i++) {
  const event = { eventId: crypto.randomUUID(), achievementKey: `SDK_WIN_${i}`, value: 1 };
  assert.equal((await sdk.progress(session.sessionToken, event)).unlocked, true);
  assert.equal((await sdk.progress(session.sessionToken, event)).duplicate, true);
}
const summary = await player.call(`/profiles/${runtime.accounts.other}/progression`);
assert.equal(summary.xp, 1250);assert.equal(summary.completedGames, 1);assert(summary.playedSeconds >= 1);
await sdk.end(session.sessionToken);assert.deepEqual(await player.call("/me/play-sessions"), []);
await assert.rejects(sdk.progress(session.sessionToken, { eventId: crypto.randomUUID(), achievementKey: "SDK_WIN_0", value: 1 }), error => error.status === 409);
console.log("PASS real HTTP: password/session/CSRF, Studio catalog/key, web session/heartbeat, Node SDK attachment/awards/retry/completion/end; 1250 XP and one badge verified.");
