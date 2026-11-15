"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, UsersRound } from "lucide-react";
import { AccountGate } from "../account";
import type { Account } from "@/lib/api";
import { useCursorPage } from "@/lib/use-cursor-page";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import type { FriendRequest, ProfilePerson } from "@/lib/profile";
import { MoreButton, PersonLink, ProfileAction, ProfileEmpty, ProfileFailure } from "./profile-ui";

export function FriendsPage({ locale, initialTab }: { locale: Locale; initialTab?: string }) {
  return <AccountGate locale={locale}>{user => <SocialHub key={user.id} user={user} locale={locale} initialTab={initialTab} />}</AccountGate>;
}
function SocialHub({ user, locale, initialTab }: { user: Account; locale: Locale; initialTab?: string }) {
  const t = profileWords(locale), router = useRouter();
  const [tab, setTab] = useState<"friends" | "incoming" | "outgoing" | "blocks">(initialTab === "incoming" ? "incoming" : "friends"), [handle, setHandle] = useState("");
  return <div className="content-width profile-page">
    <div className="profile-page-heading"><div><span className="eyebrow">GAVIX COMMUNITY</span><h1>{t.friends}</h1></div><Link className="button secondary" href={`/${locale}/profile`}>{t.myProfile}</Link></div>
    <form className="profile-search profile-panel" onSubmit={e => { e.preventDefault(); router.push(`/${locale}/u/${encodeURIComponent(handle.trim().replace(/^@/, "").toLowerCase())}`); }}>
      <label>{t.findPerson}<input name="handle" value={handle} onChange={e => setHandle(e.target.value)} required pattern="@?[A-Za-z0-9_]{3,32}" maxLength={33} placeholder="@handle" autoCapitalize="none" autoCorrect="off" /></label>
      <button className="button primary"><Search size={16} />{t.find}</button><small>{t.findHelp}</small>
    </form>
    <nav className="profile-tabs" aria-label={t.friends}>{(["friends", "incoming", "outgoing", "blocks"] as const).map(item => <button key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{t[item]}</button>)}</nav>
    <div className="profile-panel"><h2><UsersRound size={20} /> {t[tab]}</h2>{!user.emailVerified && <Link className="profile-hint" href={`/${locale}/account`}>{t.verified}</Link>}
      <SocialList key={tab} tab={tab} user={user} locale={locale} /></div>
  </div>;
}
function SocialList({ tab, user, locale }: { tab: "friends" | "incoming" | "outgoing" | "blocks"; user: Account; locale: Locale }) {
  const t = profileWords(locale);
  const page = useCursorPage<FriendRequest | ProfilePerson>(tab === "incoming" || tab === "outgoing" ? `/me/friend-requests?direction=${tab}` : `/me/${tab}`, user.id);
  return <>
    {page.error && <ProfileFailure locale={locale} error={page.error} retry={page.retry} />}
    {page.data?.items.length === 0 && <ProfileEmpty locale={locale}>{tab === "friends" ? t.noFriends : tab === "blocks" ? t.noBlocks : t.noRequests}</ProfileEmpty>}
    {page.data?.items.map(row => {
      const request = "sender" in row ? row : null;
      const person = request ? tab === "incoming" ? request.sender : request.recipient : (row as ProfilePerson).user;
      return <article className="profile-list-row" key={request?.id ?? person.id}><PersonLink user={person} locale={locale} /><div className="profile-actions">
        {request ? tab === "incoming" ? <>
          <ProfileAction locale={locale} label={t.accept} primary disabled={!user.emailVerified} path={`/me/friend-requests/${request.id}/accept`} changed={page.reload} />
          <ProfileAction locale={locale} label={t.decline} path={`/me/friend-requests/${request.id}/decline`} changed={page.reload} />
        </> : <ProfileAction locale={locale} label={t.cancelRequest} path={`/me/friend-requests/${request.id}`} method="DELETE" changed={page.reload} />
        : <ProfileAction locale={locale} label={tab === "blocks" ? t.unblock : t.unfriend} path={`/me/${tab}/${person.id}`} method="DELETE" changed={page.reload}
          confirmation={tab === "friends" ? t.unfriend : undefined} description={t.unfriendHelp} />}
      </div></article>;
    })}
    <MoreButton locale={locale} cursor={page.data?.nextCursor} loading={page.loading} more={page.more} />
  </>;
}
