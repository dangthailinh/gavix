/** GAVIX trusted-server SDK. Never bundle this module or its secret into a game client. */
export class GavixError extends Error {
  constructor(code, status) { super(code); this.name = "GavixError"; this.code = code; this.status = status; }
}
export class GavixGameServer {
  #origin; #key; #fetch; #timeout;
  constructor({ origin, serverKey, fetch: transport = globalThis.fetch, timeoutMs = 10000 }) {
    const url = new URL(origin);
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/" ||
        (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) throw new TypeError("Use an HTTPS GAVIX origin (localhost HTTP is allowed for tests)");
    if (!/^gvx_[A-Za-z0-9_-]{43}$/.test(serverKey)) throw new TypeError("Invalid GAVIX server key format");
    this.#origin = url.origin; this.#key = serverKey; this.#fetch = transport; this.#timeout = timeoutMs;
  }
  async #request(path, body) {
    const response = await this.#fetch(`${this.#origin}/api/v1/game-services/${path}`, {
      method: "POST", headers: { "Authorization": `Bearer ${this.#key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body), redirect: "error", credentials: "omit", signal: AbortSignal.timeout(this.#timeout),
    });
    if (!response.ok) {
      const problem = await response.json().catch(() => ({}));
      throw new GavixError(typeof problem.code === "string" ? problem.code : "GAVIX_UNAVAILABLE", response.status);
    }
    return response.status === 204 ? undefined : response.json();
  }
  /** Obtain code from an authenticated player; never accept a player ID as proof. Exchange is single-use. */
  exchange(code, clientRequestId = crypto.randomUUID()) { return this.#request("sessions", { code, clientRequestId }); }
  /** Every 30s while the trusted server observes gameplay. Retry the same sequence after network errors. */
  heartbeat(sessionToken, sequence, paused = false) { return this.#request("heartbeat", { sessionToken, sequence, paused }); }
  /** Persist eventId before sending; retries must reuse identical key and absolute progress value. */
  progress(sessionToken, { eventId, achievementKey, value }) {
    if (!eventId || !Number.isSafeInteger(value) || value < 0 || value > 1000000000) throw new TypeError("A persistent eventId and bounded absolute integer value are required");
    return this.#request("events", { sessionToken, eventId, achievementKey, value });
  }
  end(sessionToken) { return this.#request("end", { sessionToken }); }
}
