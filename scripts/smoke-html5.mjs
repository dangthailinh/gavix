// Fixture is generated only inside the disposable Actions stack; never in production images.
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
if (process.env.GITHUB_ACTIONS !== "true") throw new Error("Run only in the disposable GitHub Actions stack");
const compose = ["compose", "-p", "gavix", "-f", "infra/compose/dev.yaml", "-f", "infra/compose/stack.yaml", "-f", "infra/compose/ci-images.yaml", "-f", "infra/compose/html5.yaml"];
function docker(args, input) {
  const result = spawnSync("docker", [...compose, ...args], { input, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`Isolated Docker command failed: ${result.stderr}`);
  return result.stdout.trim();
}
function sql(value) { return docker(["exec", "-T", "postgres", "psql", "-U", "postgres", "-d", "gavix", "-v", "ON_ERROR_STOP=1", "-At"], value); }
const platform = "http://127.0.0.1:8088", gateway = "http://127.0.0.1:8091";
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(`${gateway}/healthz`, { signal: AbortSignal.timeout(1500) })).ok) break; } catch {}
  if (i === 59) throw new Error("HTML5 gateway did not start");
  await setTimeout(1000);
}
assert.equal(sql("SELECT count(*) FROM users"), "0", "Refuse to seed a database containing users");
const owner = randomUUID(), game = randomUUID(), release = randomUUID();
const html = "<!doctype html><title>GAVIX isolated acceptance</title><button id='play'>Play</button><output id='score'>0</output><script type='module' src='main.mjs'></script>";
const javascript = "document.getElementById('play').onclick=()=>document.getElementById('score').textContent++; ";
docker(["run", "--rm", "--no-deps", "-T", "--user", "10001:10001", "--entrypoint", "sh", "game-volume-init", "-c", `mkdir -p /srv/games/${release} && cat > /srv/games/${release}/index.html && chmod 755 /srv/games/${release} && chmod 644 /srv/games/${release}/index.html`], html);
docker(["run", "--rm", "--no-deps", "-T", "--user", "10001:10001", "--entrypoint", "sh", "game-volume-init", "-c", `cat > /srv/games/${release}/main.mjs && chmod 644 /srv/games/${release}/main.mjs`], javascript);
try {
  sql(`BEGIN;
    INSERT INTO users(id,handle,display_name,preferred_locale,email_verified_at) VALUES ('${owner}','html5_acceptance','Acceptance','vi',now());
    INSERT INTO games(id,owner_id) VALUES ('${game}','${owner}');
    INSERT INTO game_releases(id,game_id,owner_id,client_request_id,title,description,category,platform,ai_assisted,version_label,file_name,file_bytes,sha256,storage_key,state,html_ready)
    VALUES ('${release}','${game}','${owner}','${randomUUID()}','Isolated acceptance','Disposable gateway fixture','puzzle','HTML5',false,'test','test.zip',1,'${"a".repeat(64)}','fixture-${release}','AWAITING_REVIEW',true);
    UPDATE games SET current_release_id='${release}' WHERE id='${game}'; COMMIT;`);
  const url = `${gateway}/${release}/index.html`;
  assert.equal((await fetch(url)).status, 403, "Unapproved content leaked");
  sql(`UPDATE game_releases SET state='PUBLISHED' WHERE id='${release}'`);
  const response = await fetch(url, { headers: { Cookie: "gavix-local-session=untrusted" } });
  assert.equal(response.status, 200);
  assert.equal((await fetch(url, { method: "HEAD" })).status, 200, "Player host preflight failed");
  assert.match(response.headers.get("content-type"), /text\/html/);
  assert.equal(response.headers.get("set-cookie"), null);
  const csp = response.headers.get("content-security-policy");
  assert.match(csp, /sandbox allow-scripts;/); assert.doesNotMatch(csp, /allow-same-origin|allow-popups|allow-top-navigation/);
  assert.match(csp, /script-src [^;]*https: [^;]*'unsafe-eval'/);
  assert.match(csp, /style-src [^;]*https:/);
  assert.match(csp, /connect-src [^;]*https: wss:/);
  assert.match(csp, /frame-ancestors http:\/\/127\.0\.0\.1:8088/);
  assert.match(csp, /worker-src [^;]*blob:/);
  assert.match(csp, /form-action 'none'/);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  const module = await fetch(`${gateway}/${release}/main.mjs`);
  assert.equal(module.status, 200); assert.match(module.headers.get("content-type"), /javascript/);
  assert.equal((await fetch(url, { method: "POST", body: "x" })).status, 403);
  for (const path of ["/_access", "/api/v1/auth/session", `/${release}/.sha256`, `/${release}/source.zip`, `/${release}/%2e%2e/etc/passwd`]) assert.equal((await fetch(gateway + path)).status, 404, path);
  const detail = await (await fetch(`${platform}/api/v1/games/${game}`)).json();
  assert.equal(detail.playUrl, `http://localhost:8091/${release}/index.html`);
  const page = await fetch(`${platform}/vi/games/${game}`);
  assert.equal(page.status, 200); assert.match(page.headers.get("content-security-policy"), /frame-src https:\/\/challenges.cloudflare.com http:\/\/localhost:8091/);
  assert.equal((await fetch(`${platform}/api/v1/me/library`)).status, 401);
  sql(`UPDATE users SET status='SUSPENDED' WHERE id='${owner}'`);
  assert.equal((await fetch(url)).status, 403, "Suspension must immediately block new asset requests");
  sql(`UPDATE users SET status='ACTIVE' WHERE id='${owner}'; UPDATE game_releases SET state='DELETE_PENDING' WHERE id='${release}'`);
  assert.equal((await fetch(url, { headers: { "If-None-Match": response.headers.get("etag") ?? "old" } })).status, 403, "Withdrawn content served from cache");
  // The helper cannot modify live assets and restores only this generated fixture into disposable RAM.
  const restored = spawnSync("docker", ["run", "--rm", "--network", "none", "--read-only", "--user", "10001:10001", "--cap-drop", "ALL", "--security-opt", "no-new-privileges", "--memory", "32m", "--pids-limit", "16", "--tmpfs", "/restore:size=1m,mode=1777", "--mount", "type=volume,source=gavix_game-assets,target=/srv/games,readonly", "--entrypoint", "sh", "nginx:stable-alpine@sha256:583b7f2fce1cdb8da5ad5c39ebd3c33b98b87d493190e548bdee1fa8c619c311", "-c", `set -eu; tar -cf /restore/backup.tar -C /srv/games ${release}; mkdir /restore/recovered; tar -xf /restore/backup.tar -C /restore/recovered; sha256sum /restore/recovered/${release}/index.html /restore/recovered/${release}/main.mjs`], { encoding: "utf8" });
  assert.equal(restored.status, 0, restored.stderr);
  const hashes = restored.stdout.trim().split("\n").map(line => line.split(/\s+/)[0]);
  assert.deepEqual(hashes, [html, javascript].map(value => createHash("sha256").update(value).digest("hex")), "Restored asset bytes differ");
  // No cached permission or static fallback may expose files when the authorization API is down.
  sql(`UPDATE game_releases SET state='PUBLISHED' WHERE id='${release}'`);
  docker(["stop", "api"]);
  const unavailable = await fetch(url, { signal: AbortSignal.timeout(10000) });
  assert.ok(unavailable.status >= 500, "Authorization outage must fail closed");
  assert.ok(!(await unavailable.text()).includes("GAVIX isolated acceptance"));
  console.log("HTML5 isolated acceptance passed: real API/PostgreSQL + Nginx, approval, headers, read-only assets, private routes, suspension and revocation.");
  console.log("Asset restore hashes match; authorization outage blocks game bytes.");
} finally {
  sql(`BEGIN; UPDATE games SET current_release_id=NULL WHERE id='${game}'; DELETE FROM release_events WHERE release_id='${release}'; DELETE FROM game_releases WHERE id='${release}'; DELETE FROM games WHERE id='${game}'; DELETE FROM users WHERE id='${owner}'; COMMIT;`);
}
