import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";

process.env.GAVIX_SMOKE_ORIGIN = process.env.GAVIX_SMOKE_ORIGIN ?? "http://127.0.0.1:8089";
process.env.GAVIX_PUBLIC_ORIGIN = "https://gavix.khanhlab.id.vn";
await import("./smoke-stack.mjs");
const origin = process.env.GAVIX_SMOKE_ORIGIN;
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
console.log("Server stack passed: secure host cookie, disabled docs, private actuator and API readiness.");
