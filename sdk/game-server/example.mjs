// Run only on the trusted game server with Node 24; supply its own authenticated player link code.
// Do not forward arbitrary client achievement/XP payloads to this SDK.
import { GavixGameServer } from "./gavix.mjs";
const { GAVIX_ORIGIN, GAVIX_GAME_SERVER_KEY, GAVIX_PLAYER_LINK_CODE } = process.env;
if (!GAVIX_ORIGIN || !GAVIX_GAME_SERVER_KEY || !GAVIX_PLAYER_LINK_CODE) throw new Error("Set GAVIX_ORIGIN, GAVIX_GAME_SERVER_KEY and GAVIX_PLAYER_LINK_CODE on the server");
const gavix = new GavixGameServer({ origin: GAVIX_ORIGIN, serverKey: GAVIX_GAME_SERVER_KEY });
const { sessionToken, session } = await gavix.exchange(GAVIX_PLAYER_LINK_CODE);
// Your trusted game loop owns the heartbeat sequence; do not count idle/disconnected players.
await gavix.heartbeat(sessionToken, session.sequence + 1);
// After the SERVER validates a win, persist a UUID event and submit an absolute value:
// await gavix.progress(sessionToken, { eventId: persistedEvent.id, achievementKey: "FIRST_WIN", value: 1 });
await gavix.end(sessionToken);
console.log("GAVIX player link, heartbeat and end completed; no achievement was fabricated.");
