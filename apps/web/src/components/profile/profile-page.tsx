"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { Copy, LockKeyhole, Settings2, UsersRound } from "lucide-react";
import { useResource } from "@/lib/use-resource";
import { sections, type ProfileSection, type PublicProfile } from "@/lib/profile";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import type { Account } from "@/lib/api";
import { useAuth } from "../auth-provider";
import { AccountGate } from "../account";
import { GameTiles, ProfileAction, ProfileAvatar, ProfileEmpty, ProfileReportButton } from "./profile-ui";
import { ProfileSidebar } from "./profile-sidebar";
import { ProfileContent } from "./profile-content";
import { ProgressionOverview, ProfileProgression, BadgeCollection } from "../progression/profile-progression";
import { progressionWords } from "@/lib/progression-i18n";

export function OwnProfile({ locale, initialSection }: { locale: Locale; initialSection?: string }) {
  return <AccountGate locale={locale}>{user => <ProfilePage key={user.id} locale={locale} id={user.id} initialSection={initialSection} />}</AccountGate>;
}
export function ProfilePage({ locale, id, handle, initialSection }: { locale: Locale; id?: string; handle?: string; initialSection?: string }) {
  const t = profileWords(locale), { session, loading } = useAuth(), user = session?.user ?? undefined;
  const data = useResource<PublicProfile>(loading ? null : id ? `/profiles/${encodeURIComponent(id)}` : `/profiles/by-handle/${encodeURIComponent(handle ?? "")}`, user?.id ?? "guest", true);
  const refresh = data.reload;
  useEffect(() => {
    window.addEventListener("gavix:profile-changed", refresh);
    window.addEventListener("focus", refresh);
    return () => { window.removeEventListener("gavix:profile-changed", refresh); window.removeEventListener("focus", refresh); };
  }, [refresh]);
  if (data.error) return <div className="content-width profile-page"><div className="profile-empty">
    <h1>{data.error.status === 404 ? t.notFound : t.error}</h1><p>{data.error.status === 404 ? t.notFoundHelp : t.error}</p>
    <button className="button secondary" onClick={data.reload}>{t.retry}</button><Link className="text-link" href={`/${locale}`}>{t.discover}</Link></div></div>;
  if (!data.data) return <div className="content-width profile-page profile-skeleton" role="status"><div className="profile-banner" /><p>{t.loading}</p></div>;
  return <ProfileView key={`${data.data.id}:${user?.id ?? "guest"}`} profile={data.data} user={user} locale={locale} initialSection={initialSection} changed={data.reload} />;
}
function ProfileView({ profile, user, locale, initialSection, changed }: { profile: PublicProfile; user?: Account; locale: Locale; initialSection?: string; changed: () => void }) {
  const t = profileWords(locale), p = progressionWords(locale), v = profile.viewer;
  const [selected, setSelected] = useState<ProfileSection | "overview" | "progression" | "badges">(initialSection === "progression" || initialSection === "badges" ? initialSection : sections.includes(initialSection as ProfileSection) ? initialSection as ProfileSection : "overview");
  const [message, setMessage] = useState("");
  async function share() {
    try { await navigator.clipboard.writeText(new URL(`/${locale}/u/${profile.handle}`, window.location.origin).href); setMessage(t.copied); }
    catch { setMessage(t.copyFailed); }
  }
  return <div className="content-width profile-page profile-community">
    <nav className="profile-utility" aria-label={t.profile}><Link href={`/${locale}`}>GAVIX</Link><span>/</span><span>{t.profile}</span>
      {user && <div><Link href={`/${locale}/friends`}>{t.friends}</Link><Link href={`/${locale}/notifications`}>{t.notifications}</Link></div>}</nav>
    <header className="profile-hero">
      <div className="profile-banner">{profile.bannerUrl && <img src={profile.bannerUrl} alt="" fetchPriority="high" />}</div>
      <div className="profile-identity"><ProfileAvatar user={profile} large /><div className="profile-name"><h1>{profile.displayName}</h1><span>@{profile.handle}</span>
        {profile.createdAt && <small>{t.joined} {new Date(profile.createdAt).toLocaleDateString(locale, { month: "long", year: "numeric" })}</small>}</div>
        <div className="profile-actions">
          {v.owner ? <Link className="button primary" href={`/${locale}/profile/settings`}><Settings2 size={16} />{t.edit}</Link> : user ? <>
            {v.relationship === "NONE" && v.canInteract && <ProfileAction locale={locale} label={t.addFriend} path="/me/friend-requests" body={{ targetUserId: profile.id }} primary changed={changed} />}
            {v.relationship === "OUTGOING" && <ProfileAction locale={locale} label={t.cancelRequest} path={`/me/friend-requests/${v.friendRequestId}`} method="DELETE" changed={changed} />}
            {v.relationship === "INCOMING" && <><ProfileAction locale={locale} label={t.accept} path={`/me/friend-requests/${v.friendRequestId}/accept`} primary disabled={!v.canInteract} changed={changed} /><ProfileAction locale={locale} label={t.decline} path={`/me/friend-requests/${v.friendRequestId}/decline`} changed={changed} /></>}
            {v.relationship === "FRIENDS" && <span className="profile-chip"><UsersRound size={16} />{t.friends}</span>}
            {(v.canFollow || v.following) && <ProfileAction locale={locale} label={v.following ? t.unfollow : t.follow} path={`/me/following/${profile.id}`} method={v.following ? "DELETE" : "PUT"} changed={changed} />}
          </> : <Link className="button primary" href={`/${locale}/login?returnTo=${encodeURIComponent(`/${locale}/profiles/${profile.id}`)}`}>{t.login}</Link>}
          <button className="button secondary" onClick={() => void share()}><Copy size={16} />{t.share}</button>
        </div>
      </div>
      <div className="profile-bio">{profile.bio !== null ? <p className="user-text">{profile.bio || t.noBio}</p> : <p className="muted"><LockKeyhole size={14} /> {t.privateProfile}</p>}
        {message && <p role="status">{message}</p>}

        {!v.owner && user && !user.emailVerified && <Link className="text-link" href={`/${locale}/account`}>{t.verified}</Link>}
        {v.interactionBlocked && <p className="muted">{t.blocked}</p>}
        {!v.owner && user && <details className="profile-options"><summary>{t.moreActions}</summary><div className="profile-actions">
          <ProfileAction locale={locale} label={v.blockedByMe ? t.unblock : t.block} path={`/me/blocks/${profile.id}`} method={v.blockedByMe ? "DELETE" : "PUT"} changed={changed} confirmation={v.blockedByMe ? undefined : t.block} description={t.blockHelp} />
          {v.relationship === "FRIENDS" && <ProfileAction locale={locale} label={t.unfriend} path={`/me/friends/${profile.id}`} method="DELETE" changed={changed} confirmation={t.unfriend} description={t.unfriendHelp} />}
          {user.emailVerified && <ProfileReportButton locale={locale} kind="PROFILE" targetId={profile.id} />}
        </div></details>}
      </div>
    </header>
    <ProgressionOverview summary={profile.progression} locale={locale} />
    <div className="profile-community-layout">
      <div className="profile-main" id="profile-main">
        {selected === "overview" ? <>
          <section className="profile-panel"><div className="profile-panel-title"><h2>{p.progression}</h2>{profile.progression && <button className="profile-text-button" onClick={() => setSelected("progression")}>{t.viewAll} →</button>}</div><ProfileProgression userId={profile.id} viewerId={user?.id ?? "guest"} locale={locale} summary={profile.progression} preview /></section>
          <section className="profile-panel profile-showcase"><div className="profile-panel-title"><h2>{t.featured}</h2>{v.owner && <Link href={`/${locale}/profile/settings#profile-featured`}>{t.customize} →</Link>}</div>
            {profile.featuredGames === null ? <ProfileEmpty locale={locale} locked /> : profile.featuredGames.length ? <GameTiles games={profile.featuredGames} locale={locale} /> : <ProfileEmpty locale={locale}>{t.noFeatured}</ProfileEmpty>}
          </section>
          <section className="profile-panel"><div className="profile-panel-title"><h2>{t.recentActivity}</h2>{profile.sections.activity.visible && <button className="profile-text-button" onClick={() => setSelected("activity")}>{t.viewAll} →</button>}</div><ProfileContent key="activity" locale={locale} profile={profile} section="activity" user={user} changed={changed} preview /></section>
          <section className="profile-panel"><div className="profile-panel-title"><h2>{t.comments}</h2>{profile.sections.comments.visible && <button className="profile-text-button" onClick={() => setSelected("comments")}>{t.viewAll} →</button>}</div><ProfileContent key="comments-preview" locale={locale} profile={profile} section="comments" user={user} changed={changed} preview /></section>
        </> : selected === "progression" ? <section className="profile-panel"><h2>{p.progression}</h2><ProfileProgression userId={profile.id} viewerId={user?.id ?? "guest"} locale={locale} summary={profile.progression} /></section>
          : selected === "badges" ? <section className="profile-panel"><h2>{p.badges}</h2><BadgeCollection userId={profile.id} viewerId={user?.id ?? "guest"} locale={locale} visible={!!profile.progression?.progressionVisible} /></section>
          : <section className="profile-panel"><div className="profile-panel-title"><h2>{t[selected]}</h2></div><ProfileContent key={selected} locale={locale} profile={profile} section={selected} user={user} changed={changed} /></section>}
      </div>
      <ProfileSidebar profile={profile} locale={locale} viewerId={user?.id ?? "guest"} selected={selected} select={setSelected} />
    </div>
  </div>;
}
