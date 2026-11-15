import type { components } from "@gavix/api-contract";
import type { Locale } from "./i18n";
import { ApiError } from "./api";
import { progressionWords } from "./progression-i18n";
type S = components["schemas"];
export type ProgressionSummary = S["ProgressionSummary"];
export type GameProgress = S["GameProgress"];
export type GameAchievement = S["GameAchievement"];
export type ProgressionBadge = S["ProgressionBadge"];
export type PlaySession = S["PlaySession"];
export type AchievementCatalog = S["AchievementCatalog"];
export type AchievementDefinition = S["AchievementDefinition"];
export type GameLinkCode = S["GameLinkCode"];
export type GameServerKey = S["GameServerKey"];
export type BadgeShowcaseResult = S["BadgeShowcaseResult"];
export function playtime(seconds: number, locale: Locale) {
  const t = progressionWords(locale);
  if (seconds < 60) return `${Math.floor(seconds)} ${t.seconds}`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} ${t.minutes}`;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(seconds / 3600)} ${t.hours}`;
}
export function progressionError(error: unknown, locale: Locale) {
  const t = progressionWords(locale);
  if (!(error instanceof ApiError)) return t.error;
  if (error.status === 401) return t.loginRequired;
  if (error.status === 412) return t.conflict;
  if (error.status === 429) return t.rateLimit;
  return ({ PROFILE_SECTION_PRIVATE: t.private, PLAY_SESSION_ALREADY_ACTIVE: t.activeConflict,
    GAME_SERVER_NOT_CONFIGURED: t.serverUnavailable, CATALOG_REQUIRES_1000_XP: t.budget,
    INVALID_ACHIEVEMENT_CATALOG: t.invalidCatalog, ACHIEVEMENT_CATALOG_IMMUTABLE: t.immutable,
    VERIFIED_ACCOUNT_REQUIRED: t.verify, BADGE_NOT_EARNED: t.badgeUnavailable,
    PLAY_SESSION_ENDED: t.sessionEnded, PLAY_SESSION_REVOKED: t.sessionEnded,
    GAME_RELEASE_CHANGED: t.sessionEnded, PROGRESSION_DISABLED: t.disabled,
    PROGRESSION_WEB_ONLY: t.webOnly, WEB_PLAY_SESSION_REQUIRED: t.startWebFirst,
  } as Record<string, string>)[error.code] ?? t.error;
}
