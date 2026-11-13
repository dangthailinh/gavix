import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";

const origin = process.env.GAVIX_SMOKE_ORIGIN ?? "http://127.0.0.1:8088";
let response;
for (let attempt = 0; attempt < 60; attempt++) {
  try {
    response = await fetch(`${origin}/api/v1/auth/session`, { signal: AbortSignal.timeout(2000) });
    if (response.ok) break;
  } catch { /* Compose may still be starting the API. */ }
  await setTimeout(1000);
}
assert.ok(response?.ok, "API did not become ready behind the proxy");
const home = await fetch(`${origin}/`, { redirect: "manual" });
assert.equal(home.status, 307, "Homepage must redirect to the default locale");
assert.equal(home.headers.get("location"), "/vi", "Homepage must not expose the internal container origin");
const landing = await fetch(`${origin}/`);
assert.equal(landing.status, 200, "Homepage redirect must reach a usable page");
assert.equal(landing.url, new URL("/vi", origin).href, "Homepage redirect must preserve the public origin");
assert.deepEqual(await response.json(), { authenticated: false, user: null });
const providers = await fetch(`${origin}/api/v1/auth/providers`);
assert.equal(providers.status, 200);
assert.deepEqual(await providers.json(), [{ id: "google", enabled: false }, { id: "github", enabled: false }]);
const csrf = await fetch(`${origin}/api/v1/auth/csrf`);
assert.equal(csrf.status, 200);
assert.match(csrf.headers.get("set-cookie"), /HttpOnly/i);
assert.match(csrf.headers.get("set-cookie"), /SameSite=Lax/i);
const token = await csrf.json();
const denied = await fetch(`${origin}/api/v1/auth/oauth/google`, {
  method: "POST", headers: { "Content-Type": "application/json", Origin: "https://untrusted.invalid",
    Cookie: csrf.headers.get("set-cookie").split(";")[0], [token.headerName]: token.token },
  body: JSON.stringify({ locale: "vi" }),
});
assert.equal(denied.status, 403, "Cross-origin mutation was accepted");
const passwordLogin = await fetch(`${origin}/api/v1/auth/sessions`, {
  method: "POST", headers: { "Content-Type": "application/json", Origin: process.env.GAVIX_PUBLIC_ORIGIN ?? origin }, body: "{}",
});
assert.equal(passwordLogin.status, 404, "Password authentication must remain disabled by default");
assert.equal((await passwordLogin.json()).code, "FEATURE_DISABLED");
for (const page of ["/vi", "/en/login", "/vi/account", "/vi/studio"]) {
  const web = await fetch(`${origin}${page}`);
  assert.equal(web.status, 200, page);
  assert.match(web.headers.get("content-security-policy"), /nonce-/);
}
console.log("Container stack passed: web, proxy, session/provider API, CSRF/origin and CSP.");
