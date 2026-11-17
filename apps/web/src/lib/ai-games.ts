import type { components } from "@gavix/api-contract";

export type AiGame = components["schemas"]["AiGame"];
export type AiGamePage = components["schemas"]["AiGamePage"];
export type AiGameJob = components["schemas"]["AiGameImportJob"];
export type AiGameJobs = components["schemas"]["AiGameJobs"];
export type AiGamePolicy = components["schemas"]["AiGameEmbedPolicy"];
export type AiGameHistory = components["schemas"]["AiGameHistory"];
export const aiGameSandbox = "allow-scripts allow-same-origin allow-pointer-lock";
export function aiSandboxFor(game: Pick<AiGame, "embedUrl" | "playUrl">) {
  // The fictional bid uses a native form. Keep this exception on its audited
  // player URL; top navigation and popups remain sandboxed.
  return aiEmbedUrl(game) === "https://structuralvacancy.com/play" ? aiGameSandbox + " allow-forms" : aiGameSandbox;
}
export const aiGamePermissions = "fullscreen; camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'";
export const aiGameIdPattern = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

export function isAiFrameViolation(event: Pick<SecurityPolicyViolationEvent, "effectiveDirective" | "disposition" | "blockedURI">, origins: string[]) {
  if (event.disposition !== "enforce" || event.effectiveDirective !== "frame-src") return false;
  try { return origins.includes(new URL(event.blockedURI).origin); } catch { return false; }
}

export function canPlayAi(game: Pick<AiGame, "embedStatus" | "accessStatus" | "embedOrigins">) {
  return ["CANDIDATE", "VERIFIED"].includes(game.embedStatus)
    && !["LOGIN", "PAID"].includes(game.accessStatus) && game.embedOrigins.length > 0;
}

export function aiEmbedUrl(game: Pick<AiGame, "embedUrl" | "playUrl">) {
  return game.embedUrl ?? game.playUrl;
}

export function aiCreatorName(value: string, fallback: string) {
  return value.trim() && !/^(ai8games|tryaigame)$/i.test(value.trim()) ? value : fallback;
}

export function safeCreatorUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.username || url.password || !safeAiOrigin(url.origin, "gavix.invalid") || /(^|\.)(tryaigame\.com|ai8games\.com)$/.test(url.hostname)) return null;
    return value;
  } catch { return null; }
}

export function safeAiOrigin(value: string, platformHost: string): boolean {
  try {
    const u = new URL(value);
    const host = u.hostname.toLowerCase();
    const platform = platformHost.toLowerCase();
    return u.protocol === "https:" && !u.username && !u.password && !u.port && u.origin === value
      && host !== platform && !host.endsWith(`.${platform}`) && !platform.endsWith(`.${host}`)
      && !host.endsWith(".") && host !== "localhost" && !host.endsWith(".local")
      && !host.endsWith(".internal") && !host.endsWith(".localhost")
      && !/^[\d.]+$/.test(host) && !host.includes(":");
  } catch { return false; }
}
export function validAiPolicy(value: unknown, platformHost: string): value is AiGamePolicy {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<AiGamePolicy>;
  if (!Array.isArray(p.origins) || !p.origins.length || p.origins.length > 5 || typeof p.playUrl !== "string" || typeof p.version !== "number") return false;
  try {
    const play = new URL(p.playUrl);
    return !play.username && !play.password && p.origins.every(o => typeof o === "string" && safeAiOrigin(o, platformHost)) && p.origins.includes(play.origin);
  } catch { return false; }
}
export function safeAiThumbnail(value: string | null) {
  if (!value) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || u.username || u.password || u.port || u.search || u.hash || !/^\/[A-Za-z0-9_./-]+\.(webp|jpg|jpeg|png)$/.test(u.pathname)) return null;
    return (u.hostname === "tryaigame.com" && u.pathname.startsWith("/assets/covers/")) || (u.hostname === "ai8games.com" && u.pathname.startsWith("/shots/")) ? value : null;
  } catch { return null; }
}
export function aiQuery(params: Record<string, string | string[] | undefined>) {
  const result = new URLSearchParams();
  for (const key of ["q", "genre", "model", "source", "state"] as const) {
    const value = params[key];
    if (typeof value === "string" && value.trim()) result.set(key, value.trim().slice(0, key === "q" ? 100 : 80));
  }
  const page = Number(params.page);
  if (Number.isInteger(page) && page > 0 && page <= 10000) result.set("page", String(page));
  return result.toString();
}
