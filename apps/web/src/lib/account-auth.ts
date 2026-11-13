import type { Locale } from "./i18n";
export function accountDestination(locale: Locale, requested: string | null) {
  const allowed = ["account", "library", "studio"].map(
    (part) => `/${locale}/${part}`,
  );
  return requested && allowed.includes(requested)
    ? requested
    : `/${locale}/account`;
}
export function emailLinkToken(hash: string) {
  const token = new URLSearchParams(hash.replace(/^#/, "")).get("token") ?? "";
  return /^[A-Za-z0-9_-]{43}$/.test(token) ? token : "";
}
