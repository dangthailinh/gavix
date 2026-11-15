"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { api, type Account } from "@/lib/api";
import { useCursorPage } from "@/lib/use-cursor-page";
import { profileChanged, profileHref, type ProfileNotifications } from "@/lib/profile";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "../auth-provider";
import { AccountGate } from "../account";
import { MoreButton, ProfileAvatar, ProfileEmpty, ProfileFailure } from "./profile-ui";

/** Poll only while visible; cache is keyed to the account and never persisted. */
function useNotificationSummary(id?: string) {
  const [result, setResult] = useState<{ id: string; data: ProfileNotifications }>();
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!id) return;
    const abort = new AbortController();
    let running = false;
    async function fetchSummary() {
      if (document.visibilityState !== "visible" || running) return;
      running = true;
      try { const data = await api<ProfileNotifications>("/me/profile-notifications?limit=1", { signal: abort.signal }); if (!abort.signal.aborted) setResult({ id: id!, data }); }
      catch { /* The full inbox provides a retry and error state. */ }
      finally { running = false; }
    }
    void fetchSummary();
    const timer = setInterval(() => void fetchSummary(), 30000);
    const changed = () => setRevision(n => n + 1);
    window.addEventListener("gavix:profile-changed", changed);
    document.addEventListener("visibilitychange", fetchSummary);
    return () => { abort.abort(); clearInterval(timer); window.removeEventListener("gavix:profile-changed", changed); document.removeEventListener("visibilitychange", fetchSummary); };
  }, [id, revision]);
  return result?.id === id ? result?.data : undefined;
}
export function ProfileNotificationLink({ locale }: { locale: Locale }) {
  const { session } = useAuth(), t = profileWords(locale), data = useNotificationSummary(session?.user?.id);
  if (!session?.user) return null;
  return <Link className="icon-button profile-notification-link" title={t.notifications} href={`/${locale}/notifications`} aria-label={`${t.notifications}${data?.unreadCount ? `, ${data.unreadCount} ${t.unread}` : ""}`}>
    <MessageCircle size={19} />{!!data?.unreadCount && <span aria-hidden>{data.unreadCount > 99 ? "99+" : data.unreadCount}</span>}
  </Link>;
}
export function NotificationsPage({ locale }: { locale: Locale }) {
  return <AccountGate locale={locale}>{user => <Inbox key={user.id} user={user} locale={locale} />}</AccountGate>;
}
function Inbox({ user, locale }: { user: Account; locale: Locale }) {
  const t = profileWords(locale), page = useCursorPage<ProfileNotifications["items"][number]>("/me/profile-notifications", user.id);
  const [busy, setBusy] = useState(false), [error, setError] = useState<unknown>();
  const newest = page.data?.items[0]?.id;
  async function markRead() {
    if (!newest) return;
    setBusy(true); setError(undefined);
    try { await api("/me/profile-notifications/read", { method: "POST", body: JSON.stringify({ throughId: newest }) }); page.reload(); profileChanged(); }
    catch (error) { setError(error); } finally { setBusy(false); }
  }
  return <div className="content-width profile-page"><div className="profile-page-heading"><h1>{t.notifications}</h1><Link className="button secondary" href={`/${locale}/friends`}>{t.friends}</Link></div>
    <div className="profile-panel"><div className="profile-actions"><button className="button secondary" disabled={busy || !page.data?.items.some(item => !item.read)} onClick={() => void markRead()}>{busy ? t.loading : t.markRead}</button><button className="button ghost" disabled={busy} onClick={page.reload}>{t.refresh}</button></div>
      {error !== undefined && <ProfileFailure locale={locale} error={error} />}
      {page.error && <ProfileFailure locale={locale} error={page.error} retry={page.retry} />}
      {page.data?.items.length === 0 && <ProfileEmpty locale={locale}>{t.noNotifications}</ProfileEmpty>}
      <ol className="profile-notifications">{page.data?.items.map(item => <li key={item.id} className={item.read ? "" : "is-unread"}>
        <Link href={item.kind === "FRIEND_REQUEST" ? `/${locale}/friends?tab=incoming` : item.kind === "PROFILE_COMMENT" ? `${profileHref(locale, user.id)}?section=comments` : profileHref(locale, item.actor.id)}>
          <ProfileAvatar user={item.actor} /><span><strong>{item.actor.displayName}</strong> {t[item.kind]}<time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString(locale)}</time></span>
          {!item.read && <span className="profile-unread-dot" aria-label={t.unread} />}
        </Link></li>)}</ol>
      <MoreButton locale={locale} cursor={page.data?.nextCursor} loading={page.loading} more={page.more} />
    </div></div>;
}
