import { aiGameIdPattern } from "./ai-games";
import type { Locale } from "./i18n";
export function isAiGameDestination(locale: Locale, path: string) {
  return path === `/${locale}/ai-games` || new RegExp(`^/${locale}/ai-games/${aiGameIdPattern}$`).test(path);
}
export function accountLoginHref(locale: Locale, path: string) {
  const login = `/${locale}/login`;
  return isAiGameDestination(locale, path) ? `${login}?returnTo=${encodeURIComponent(path)}` : login;
}
export function accountDestination(locale: Locale, requested: string | null) {
  const allowed = ["desktop-connect", "account", "library", "studio", "profile", "profile/settings", "friends", "notifications"].map(
    (part) => `/${locale}/${part}`,
  );
  const profile = new RegExp(`^/${locale}/(?:profiles/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}|u/[a-z0-9_]{3,32})$`);
  return requested && (allowed.includes(requested) || isAiGameDestination(locale, requested) || profile.test(requested))
    ? requested
    : `/${locale}/account`;
}
export function emailLinkToken(hash: string) {
  const token = new URLSearchParams(hash.replace(/^#/, "")).get("token") ?? "";
  return /^[A-Za-z0-9_-]{43}$/.test(token) ? token : "";
}
