import snapshot from "../data/y8-demo.json";

export const y8Games = snapshot.games;
export const y8Cover = (id: string) => `/y8/${id}.webp`;
export const y8Source = { url: snapshot.source, fetchedAt: snapshot.fetchedAt };
export type Y8Game = (typeof y8Games)[number];
export function y8Game(id: string) { return y8Games.find((game) => game.id === id); }

// The catalog is a reviewed, build-time snapshot. Never accept an embed URL from
// query parameters, a user upload, or postMessage. Y8 may redirect embeds to
// www.y8.com or vi.y8.com, independently of the GAVIX page locale.
export function y8EmbedUrl(id: string): string | null {
  const game = y8Game(id);
  return game?.embedUrl === `https://y8.com/embed/${id}` ? game.embedUrl : null;
}

export function y8FrameSources(pathname: string): string {
  const match = /^\/(?:vi|en)\/demo\/html5\/([a-z0-9_]+)\/?$/.exec(pathname);
  const url = match ? y8EmbedUrl(match[1]) : null;
  if (!url) return "";
  const sources = [
    url,
    url.replace("https://y8.com/", "https://www.y8.com/"),
    url.replace("https://y8.com/", "https://vi.y8.com/"),
  ];
  return ` ${sources.join(" ")}`;
}

export const y8Sandbox = "allow-scripts allow-same-origin";
export const y8Permissions = "fullscreen; camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'";
