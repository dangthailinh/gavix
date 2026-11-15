import { test } from "node:test";
import assert from "node:assert/strict";
import { GavixGameServer, GavixError } from "./gavix.mjs";
const key = `gvx_${"a".repeat(43)}`;
test("SDK sends server-only credentials, rejects redirect and preserves retry identities", async () => {
  const calls = [];
  const sdk = new GavixGameServer({ origin: "https://gavix.example", serverKey: key, fetch: async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return Response.json({ duplicate: calls.length > 1 }); } });
  const event = { eventId: crypto.randomUUID(), achievementKey: "FIRST_WIN", value: 1 };
  await sdk.progress("player-session", event); await sdk.progress("player-session", event);
  assert.deepEqual(calls[0].body, calls[1].body); assert.equal(calls[0].url, "https://gavix.example/api/v1/game-services/events");
  assert.equal(calls[0].init.headers.Authorization, `Bearer ${key}`); assert.equal(calls[0].init.headers.Origin, undefined);
  assert.equal(calls[0].init.redirect, "error"); assert.equal(calls[0].init.credentials, "omit"); assert.equal(calls[0].body.userId, undefined);
});
test("SDK exchanges player code and never invents XP or elapsed time", async () => {
  const bodies = [];
  const sdk = new GavixGameServer({ origin: "http://127.0.0.1:8098", serverKey: key, fetch: async (_, init) => { bodies.push(JSON.parse(init.body)); return Response.json({}); } });
  await sdk.exchange("one-use-code", "client-id"); await sdk.heartbeat("session", 2, true); await sdk.end("session");
  assert.deepEqual(bodies, [{ code: "one-use-code", clientRequestId: "client-id" }, { sessionToken: "session", sequence: 2, paused: true }, { sessionToken: "session" }]);
});
test("SDK surfaces stable API errors without exposing the secret", async () => {
  const sdk = new GavixGameServer({ origin: "https://gavix.example", serverKey: key, fetch: async () => Response.json({ code: "INVALID_GAME_SERVER_KEY" }, { status: 401 }) });
  await assert.rejects(sdk.end("session"), error => error instanceof GavixError && error.status === 401 && error.code === "INVALID_GAME_SERVER_KEY" && !String(error).includes(key));
});
test("SDK refuses insecure remote origins, credential URLs and unbounded events", () => {
  for (const origin of ["http://example.com", "https://user:pass@example.com", "https://example.com/path", "https://example.com?token=abc"]) assert.throws(() => new GavixGameServer({ origin, serverKey: key }));
  const sdk = new GavixGameServer({ origin: "https://example.com", serverKey: key });
  assert.throws(() => sdk.progress("session", { value: 1, achievementKey: "WIN" }));
  assert.throws(() => sdk.progress("session", { eventId: "event", value: Infinity, achievementKey: "WIN" }));
});
