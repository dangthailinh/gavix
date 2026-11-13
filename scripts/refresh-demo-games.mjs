// Run manually from the repository root. No API keys, database writes or build-time requests.
import { mkdir, rename, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const selection = [
  [3, ["action"]], [475, ["adventure"]], [516, ["action"]],
  [13, ["adventure"]], [560, ["casual", "simulation"]], [212, ["action"]],
  [523, ["casual"]], [2, ["action"]], [449, ["adventure"]],
  [345, ["simulation"]], [347, ["simulation"]], [522, ["adventure"]],
];
const directory = new URL("../apps/web/src/data/", import.meta.url);
const output = new URL("freetogame-demo.json", directory);
const temporary = new URL("freetogame-demo.json.tmp", directory);

function text(value, max = 500) {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new Error("Invalid API text");
  return value.trim();
}
function sourceUrl(value, image = false) {
  const url = new URL(text(value, 1024));
  if (url.protocol !== "https:" || url.hostname !== "www.freetogame.com" || url.port ||
      url.username || url.password || url.search || url.hash ||
      (image && !/^\/g\/\d+\/[\w.-]+\.(jpg|png|webp)$/i.test(url.pathname))) {
    throw new Error("Unexpected source URL");
  }
  return url.href;
}

const games = [];
for (const [id, categories] of selection) {
  const response = await fetch(`https://www.freetogame.com/api/game?id=${id}`, {
    signal: AbortSignal.timeout(20000), redirect: "error",
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(`FreeToGame ${id}: HTTP ${response.status}, expected JSON`);
  }
  const data = await response.json();
  if (data.id !== id || data.status !== "Live" || !Array.isArray(data.screenshots) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(data.release_date) ||
      !["Windows", "Web Browser"].includes(data.platform)) throw new Error(`Invalid game ${id}`);
  games.push({
    id: `freetogame-${id}`, sourceId: id, title: text(data.title, 150),
    description: text(data.short_description), thumbnail: sourceUrl(data.thumbnail, true),
    screenshots: data.screenshots.slice(0, 4).map((screenshot) => sourceUrl(screenshot.image, true)),
    genre: text(data.genre, 80), categories, platform: data.platform === "Web Browser" ? "browser" : "windows",
    developer: text(data.developer, 180), publisher: text(data.publisher, 180),
    releaseDate: data.release_date, sourceUrl: sourceUrl(data.freetogame_profile_url),
  });
  console.log(`Imported ${id}: ${data.title}`);
  await delay(150); // Stay below the provider's 10 requests/second limit.
}
await mkdir(directory, { recursive: true });
await writeFile(temporary, JSON.stringify({ source: "FreeToGame", sourceUrl: "https://www.freetogame.com",
  apiDocs: "https://www.freetogame.com/api-doc", fetchedAt: new Date().toISOString(), games }, null, 2) + "\n");
await rename(temporary, output); // Keep the previous snapshot if any request fails.
console.log(`Saved ${games.length} games. Review the snapshot diff before committing.`);
