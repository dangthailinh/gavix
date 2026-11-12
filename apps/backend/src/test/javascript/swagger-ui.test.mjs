import { readFile } from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const source = await readFile(new URL("../../main/resources/api-docs/swagger-initializer.js", import.meta.url), "utf8");
function setup(fetch, ui = {}) {
  let config;
  const bundle = (value) => { config = value; return ui; };
  bundle.presets = { apis: {} };
  vm.runInNewContext(source, { URL, window: { location: { origin: "http://localhost:8080" } }, fetch, SwaggerUIBundle: bundle });
  return config;
}

test("loads only the canonical local spec and does not persist credentials", () => {
  const config = setup();
  assert.equal(config.url, "/v3/api-docs.yaml");
  assert.equal(config.validatorUrl, null);
  assert.equal(config.queryConfigEnabled, false);
  assert.equal(config.persistAuthorization, false);
  assert.equal(config.showMutatedRequest, false);
});

test("GET uses the current session without fetching CSRF", async () => {
  const config = setup(() => assert.fail("GET must not fetch CSRF"));
  const request = { url: "/api/v1/auth/session", method: "GET" };
  assert.equal(await config.requestInterceptor(request), request);
  assert.equal(request.credentials, "same-origin");
});

test("each mutation fetches a fresh token and replaces manually entered CSRF", async () => {
  let calls = 0;
  const config = setup(async (url, options) => {
    assert.equal(url, "/api/v1/auth/csrf");
    assert.equal(options.cache, "no-store");
    assert.equal(options.credentials, "same-origin");
    return { ok: true, json: async () => ({ headerName: "X-CSRF-TOKEN", token: `token-${++calls}` }) };
  });
  for (const [index, method] of ["POST", "PATCH", "DELETE"].entries()) {
    const request = await config.requestInterceptor({ url: "/api/v1/auth/session", method, headers: { "x-csrf-token": "old", Origin: "https://other.example", "If-Match": '"1"' } });
    assert.equal(request.headers["X-CSRF-TOKEN"], `token-${index + 1}`);
    assert.equal(request.headers["x-csrf-token"], undefined);
    assert.equal(request.headers.Origin, undefined);
    assert.equal(request.headers["If-Match"], '"1"');
  }
});

test("prefills only managed headers so required validation can run before the interceptor", () => {
  const calls = [];
  const spec = {
    components: { parameters: { Csrf: { name: "X-CSRF-TOKEN", in: "header", required: true } } },
    paths: { "/me": {
      parameters: [{ name: "Origin", in: "header", required: true }],
      patch: { parameters: [{ $ref: "#/components/parameters/Csrf" }, { name: "If-Match", in: "header", required: true }] },
      get: {},
    } },
  };
  const config = setup(undefined, {
    specSelectors: { specJson: () => ({ toJS: () => spec }) },
    specActions: { changeParam: (...args) => calls.push(JSON.parse(JSON.stringify(args))) },
  });
  config.onComplete();
  assert.deepEqual(calls, [
    [["/me", "patch"], "Origin", "header", "http://localhost:8080"],
    [["/me", "patch"], "X-CSRF-TOKEN", "header", "automatically-generated-before-request"],
  ]);
});

test("rejects cross-origin requests and mutations outside the API", async () => {
  const config = setup(() => assert.fail("Invalid URL must not fetch CSRF"));
  await assert.rejects(config.requestInterceptor({ url: "https://other.example/api/v1/me" }), /origin/);
  await assert.rejects(config.requestInterceptor({ url: "/not-an-api", method: "POST" }), /mutations/);
});

test("stops requests when CSRF is unavailable or invalid", async () => {
  for (const response of [{ ok: false }, { ok: true, json: async () => ({ token: "secret", headerName: "Authorization" }) }]) {
    const config = setup(async () => response);
    await assert.rejects(config.requestInterceptor({ url: "/api/v1/me", method: "PATCH" }), /CSRF/);
  }
});
