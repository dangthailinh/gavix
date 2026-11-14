/** Use a configured Google OAuth web client; it may also serve login. Drive consent/tokens remain separate. */
import { createServer } from "node:http";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const clientId = process.env.GAVIX_DRIVE_CLIENT_ID;
class SetupFailure extends Error {}
const clientSecret = process.env.GAVIX_DRIVE_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error("Set GAVIX_DRIVE_CLIENT_ID and GAVIX_DRIVE_CLIENT_SECRET in an ignored environment file. See docs/DRIVE_STORAGE.md.");
  process.exit(1);
}
const redirect = "http://127.0.0.1:8765/oauth/callback";
const state = randomBytes(32).toString("base64url");
const verifier = randomBytes(32).toString("base64url");
const consent = new URL("https://accounts.google.com/o/oauth2/v2/auth");
consent.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirect, response_type: "code",
  scope: "https://www.googleapis.com/auth/drive.file", access_type: "offline", prompt: "consent", state,
  code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" }).toString();

async function request(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(30000), redirect: "error" });
  if (!response.ok) throw new SetupFailure(`Google request failed (${response.status}). Check consent, Drive API and OAuth client configuration.`);
  return response.json();
}
let accepting = true;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1:8765");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  const supplied = Buffer.from(url.searchParams.get("state") ?? "");
  const matches = supplied.length === Buffer.byteLength(state) && timingSafeEqual(supplied, Buffer.from(state));
  if (!accepting || req.method !== "GET" || url.pathname !== "/oauth/callback" || !matches) { res.writeHead(400).end("Invalid callback."); return; }
  accepting = false;
  try {
    if (url.searchParams.has("error") || !url.searchParams.get("code")) throw new SetupFailure("Consent was not granted.");
    const tokens = await request("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code: url.searchParams.get("code"), client_id: clientId, client_secret: clientSecret, redirect_uri: redirect, grant_type: "authorization_code", code_verifier: verifier }) });
    if (!tokens.refresh_token || !tokens.scope?.split(" ").includes("https://www.googleapis.com/auth/drive.file")) throw new SetupFailure("Offline Drive permission is missing. Re-run and grant consent to the dedicated storage account.");
    const folder = await request("https://www.googleapis.com/drive/v3/files?fields=id", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokens.access_token}` },
      body: JSON.stringify({ name: "GAVIX private game storage", mimeType: "application/vnd.google-apps.folder" }) });
    if (!/^[A-Za-z0-9_-]{10,200}$/.test(folder.id)) throw new SetupFailure("Google did not return a valid folder ID.");
    const output = resolve(".local", `drive-${Date.now()}.env`);
    await mkdir(resolve(".local"), { recursive: true, mode: 0o700 });
    const values = { GAVIX_DRIVE_ENABLED: "false", GAVIX_DRIVE_CLIENT_ID: clientId, GAVIX_DRIVE_CLIENT_SECRET: clientSecret,
      GAVIX_DRIVE_REFRESH_TOKEN: tokens.refresh_token, GAVIX_DRIVE_FOLDER_ID: folder.id, GAVIX_DRIVE_UPLOAD_KEY: randomBytes(32).toString("base64"), GAVIX_DRIVE_SCAN_ENABLED: "false" };
    // JSON string quoting is accepted by Node --env-file and Compose, without shell interpolation.
    await writeFile(output, Object.entries(values).map(([key, value]) => `${key}=${JSON.stringify(value)}`).join("\n") + "\n", { mode: 0o600, flag: "wx" });
    console.log(`Created a PRIVATE Drive folder. Configuration saved to ${output}. No credentials printed. Keep this file private; enable storage/scanning only after completing the runbook.`);
    res.end("Drive configuration saved locally. You can close this tab. Storage remains disabled until configured by the operator.");
  } catch (error) {
    // Do not log HTTP bodies, callback URL, token objects or fetch errors containing credentials.
    console.error(error instanceof SetupFailure ? error.message : "Setup failed. Check the private OAuth client configuration and retry.");
    res.writeHead(400).end("Setup failed. Check the terminal; no secrets are displayed here.");
    process.exitCode = 1;
  } finally { clearTimeout(timeout); server.close(); }
});
server.listen(8765, "127.0.0.1", () => {
  console.log("Sign in as the dedicated GAVIX storage account and open this consent URL manually:\n" + consent.href);
});
server.on("error", () => { console.error("Cannot listen on 127.0.0.1:8765. Close the conflicting process and retry."); process.exitCode = 1; clearTimeout(timeout); });
const timeout = setTimeout(() => { console.error("Setup expired after 10 minutes. Run again when ready."); server.close(); process.exitCode = 1; }, 600000);
