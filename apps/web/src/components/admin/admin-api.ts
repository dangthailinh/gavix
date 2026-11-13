import type { components } from "@gavix/api-contract";
import { ApiError } from "@/lib/api";
import { adminWords } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export type AdminUser = components["schemas"]["AdminUser"];
export type AdminRole = AdminUser["roles"][number];
export type AdminUsers = components["schemas"]["AdminUsers"];
export type AdminAuditPage = components["schemas"]["AdminAuditPage"];
export type AdminOverview = components["schemas"]["AdminOverview"];
export const allRoles: AdminRole[] = ["USER", "CREATOR", "MODERATOR", "ADMIN"];
export function adminError(error: unknown, locale: Locale): string {
  const t = adminWords(locale);
  if (!(error instanceof ApiError)) return t.unavailable;
  if (error.status === 401 || error.status === 403) return t.forbidden;
  const messages: Record<string, string> = {
    ADMIN_VERSION_CONFLICT: t.conflict, ADMIN_VERSION_REQUIRED: t.conflict,
    ADMIN_SELF_CHANGE_FORBIDDEN: t.selfError, ADMIN_TARGET_NOT_ELIGIBLE: t.eligibleError,
    ADMIN_LAST_ADMIN: t.lastAdmin, ADMIN_INVALID_ROLES: t.invalid, VALIDATION_FAILED: t.invalid,
  };
  return messages[error.code] ?? t.unavailable;
}
