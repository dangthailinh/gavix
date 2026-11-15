import type { components } from "@gavix/api-contract";
import { ApiError } from "./api";
import { profileWords } from "./profile-i18n";
import type { Locale } from "./i18n";
type Schema = components["schemas"];
export type PublicProfile = Schema["PublicProfile"];
export type ProfileIdentity = Schema["PublicProfileIdentity"];
export type ProfileSettings = Schema["ProfileSettings"];
export type ProfileSettingsEdit = Schema["ProfileSettingsEdit"];
export type ProfileGame = Schema["ProfileGame"];
export type ProfileReview = Schema["ProfileReview"];
export type ProfilePerson = Schema["ProfilePerson"];
export type ProfileActivity = Schema["ProfileActivity"];
export type ProfileComment = Schema["ProfileComment"];
export type FriendRequest = Schema["ProfileFriendRequest"];
export type ProfileReport = Schema["ProfileReport"];
export type ProfileNotifications = Schema["ProfileNotifications"];
export type ProfileSection = keyof PublicProfile["sections"];
export type CursorPage<T> = { items: T[]; nextCursor: string | null };
export const sections: ProfileSection[] = ["games", "library", "reviews", "activity", "friends", "followers", "following", "comments"];
export const profileHref = (locale: Locale, id: string) => `/${locale}/profiles/${encodeURIComponent(id)}`;
export const profileChanged = () => window.dispatchEvent(new Event("gavix:profile-changed"));
export function profileError(error: unknown, locale: Locale) {
  const t = profileWords(locale);
  if (!(error instanceof ApiError)) return t.error;
  if (error.status === 401) return t.expired;
  if (error.status === 429) return t.slow;
  if (error.status === 412) return t.conflict;
  if (error.status === 413 || error.code.startsWith("IMAGE_")) return t.imageError;
  return ({
    PROFILE_SECTION_PRIVATE: t.privateSection, INTERACTION_BLOCKED: t.blocked,
    PROFILE_MODERATED: t.moderated, VERIFIED_ACCOUNT_REQUIRED: t.verified,
    PROFILE_COMMENTS_DISABLED: t.commentsRestricted, HANDLE_TAKEN: t.handleTaken,
    INCOMING_FRIEND_REQUEST_EXISTS: t.incomingExists, FRIEND_REQUEST_RESOLVED: t.requestResolved,
    PROFILE_NOT_FOUND: t.notFound, INVALID_FEATURED_GAMES: t.featuredInvalid,
    ALREADY_FRIENDS: t.alreadyFriends,
  } as Record<string, string>)[error.code] ?? t.error;
}
export function validateProfileImage(file: Pick<File, "size" | "type">) {
  return file.size > 0 && file.size <= 2 * 1024 * 1024 && ["image/png", "image/jpeg"].includes(file.type);
}
export function mergeCursorItems<T>(previous: T[], incoming: T[], key: (item: T) => string): T[] {
  const result = new Map(previous.map(item => [key(item), item]));
  incoming.forEach(item => result.set(key(item), item));
  return [...result.values()];
}
