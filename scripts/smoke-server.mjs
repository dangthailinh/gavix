import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { verifyAiGameCsp } from "./smoke-ai-game-csp.mjs";

process.env.GAVIX_SMOKE_ORIGIN = process.env.GAVIX_SMOKE_ORIGIN ?? "http://127.0.0.1:8089";
process.env.GAVIX_PUBLIC_ORIGIN = "https://gavix.khanhlab.id.vn";
await import("./smoke-stack.mjs");
const origin = process.env.GAVIX_SMOKE_ORIGIN;
// Home Server may retain an older, operator-owned Compose manifest. Its images
// must provide the API default even when that manifest has no web environment.
assert.ok(process.env.WEB_IMAGE, "WEB_IMAGE is required for release image verification");
const imageEnv = JSON.parse(execFileSync("docker", ["image", "inspect", process.env.WEB_IMAGE,
  "--format", "{{json .Config.Env}}"], { encoding: "utf8" }));
assert.ok(imageEnv.includes("GAVIX_API_INTERNAL_URL=http://api:8080"), "Web image lacks internal API default for existing deployments");
await verifyAiGameCsp(origin);
const csrf = await fetch(`${origin}/api/v1/auth/csrf`);
const cookie = csrf.headers.get("set-cookie");
assert.match(cookie, /__Host-gavix-session=/);
assert.match(cookie, /;\s*Secure(?:;|$)/i);
assert.match(cookie, /;\s*Path=\/(?:;|$)/i);
assert.doesNotMatch(cookie, /;\s*Domain=/i);
for (const path of ["/swagger-ui", "/swagger-ui/index.html", "/v3/api-docs.yaml", "/actuator", "/actuator/health"]) {
  assert.equal((await fetch(`${origin}${path}`)).status, 404, path);
}
await setTimeout(200);
const health = await fetch(`${origin}/healthz`);
assert.equal(health.status, 200);
assert.equal((await health.json()).status, "UP");
const installerPath = "/downloads/GAVIX-Launcher-x64-setup.exe";
const downloadPage = await fetch(`${origin}/vi/offline-games`);
assert.equal(downloadPage.status, 200);
assert.ok((await downloadPage.text()).includes(`href="${installerPath}"`), "Installer link missing");
const installer = await fetch(origin + installerPath);
assert.equal(installer.status, 200);
const expectedHash = readFileSync(new URL("../apps/desktop/installer.sha256", import.meta.url), "utf8").split(/\s+/)[0];
assert.equal(createHash("sha256").update(Buffer.from(await installer.arrayBuffer())).digest("hex"), expectedHash);
// Exercise Sharp and on-disk caching without depending on an external image host.
const image = await fetch(`${origin}/_next/image?url=%2Fbrand%2Fgavix-original.png&w=256&q=75`);
assert.equal(image.status, 200, "image optimizer on read-only server");
assert.match(image.headers.get("content-type") ?? "", /^image\//);
assert.ok((await image.arrayBuffer()).byteLength > 0);
execFileSync("docker", ["compose", "-p", "gavix-server-ci", "-f", "infra/compose/compose.production.yaml",
  "-f", "infra/compose/ci-server.yaml", "exec", "-T", "web", "node", "-e", `
  const fs = require('node:fs');
  const assert = require('node:assert/strict');
  const cache = '/app/apps/web/.next/cache';
  assert.equal(fs.realpathSync(cache), '/tmp');
  (async () => {
    for (let i = 0; i < 30; i++) {
      if (fs.existsSync(cache + '/images') && fs.readdirSync(cache + '/images', {recursive: true}).length > 1) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error('Image cache was not persisted in the bounded tmpfs');
  })().catch(error => { console.error(error.message); process.exitCode = 1; });
`], { stdio: "inherit" });
console.log("Server stack passed: secure host cookie, disabled docs, private actuator, API readiness and writable image cache.");
