import { entryPath } from "./studio-experience";
/** Server config only; never accept an iframe origin from an untrusted game record. */
export function gameOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.origin !== value || url.username || url.password || !(url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost"))) return null;
    return url.origin;
  } catch { return null; }
}
export function safePlayUrl(value: string | null, allowed: string | null, release: string, entry?: string | null): string | null {
  if (!allowed || !value || !/^[a-f0-9-]{36}$/.test(release)) return null;
  const path=entryPath(entry);
  if(!path) return null;
  return value === `${allowed}/${release}/${path}` ? value : null;
}
