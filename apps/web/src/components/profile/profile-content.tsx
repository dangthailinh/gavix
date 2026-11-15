"use client";
import { useState } from "react";
import Link from "next/link";
import { api, type Account } from "@/lib/api";
import { useCursorPage } from "@/lib/use-cursor-page";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { profileChanged, type PublicProfile, type ProfileSection, type ProfileGame, type ProfileReview, type ProfilePerson, type ProfileActivity, type ProfileComment } from "@/lib/profile";
import { GameTiles, MoreButton, PersonLink, ProfileAction, ProfileEmpty, ProfileFailure, ProfileReportButton } from "./profile-ui";

type Content = ProfileGame | ProfileReview | ProfilePerson | ProfileActivity | ProfileComment;
export function ProfileContent({ profile, section, locale, user, changed, preview = false }: {
  profile: PublicProfile; section: ProfileSection; locale: Locale; user?: Account; changed: () => void; preview?: boolean;
}) {
  const t = profileWords(locale), allowed = profile.sections[section].visible;
  const page = useCursorPage<Content>(allowed ? `/profiles/${profile.id}/${section}` : null, user?.id ?? "guest", preview ? 4 : 20);
  const [body, setBody] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>();
  async function comment() {
    setBusy(true); setError(undefined);
    try { await api(`/profiles/${profile.id}/comments`, { method: "POST", body: JSON.stringify({ body: body.trim() }) }); setBody(""); page.reload(); changed(); profileChanged(); }
    catch (error) { setError(error); } finally { setBusy(false); }
  }
  if (!allowed) return <ProfileEmpty locale={locale} locked />;
  const refresh = () => { page.reload(); changed(); };
  return <section className="profile-content" aria-label={t[section]}>
    {section === "comments" && (profile.viewer.canComment ? <form className="profile-comment-form" onSubmit={e => { e.preventDefault(); void comment(); }}>
      <label>{t.writeComment}<textarea required maxLength={2000} value={body} rows={3} onChange={e => setBody(e.target.value)} /></label>
      <div className="profile-form-actions"><small className="muted">{body.length}/2000</small><button className="button primary" disabled={busy || !body.trim()}>{busy ? t.loading : t.post}</button></div>
      {error !== undefined && <ProfileFailure locale={locale} error={error} />}
    </form> : <p className="profile-hint">{user ? t.commentsRestricted : <Link href={`/${locale}/login`}>{t.loginHelp}</Link>}</p>)}
    {page.error && <ProfileFailure locale={locale} error={page.error} retry={page.retry} />}
    {page.data?.items.length === 0 && <ProfileEmpty locale={locale}>{section === "activity" ? t.emptyActivity : t.empty}</ProfileEmpty>}
    {page.data && (section === "games" || section === "library") && <GameTiles games={page.data.items as ProfileGame[]} locale={locale} />}
    {page.data?.items.map(item => {
      if ("user" in item) return <article className="profile-list-row" key={item.user.id}><PersonLink user={item.user} locale={locale} /></article>;
      if ("author" in item) return <article className="profile-comment" key={item.id}>
        <div className="profile-row-heading"><PersonLink user={item.author} locale={locale} /><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(locale)}</time></div>
        <p className="user-text">{item.body}</p><div className="profile-actions">
          {user && (profile.viewer.owner || item.author.id === user.id) && <ProfileAction locale={locale} label={t.delete} path={`/profile-comments/${item.id}`} method="DELETE" changed={refresh} confirmation={t.deleteComment} description={t.deleteCommentHelp} />}
          {user?.emailVerified && user.id !== item.author.id && <ProfileReportButton locale={locale} kind="PROFILE_COMMENT" targetId={item.id} />}
        </div></article>;
      if ("rating" in item) return <article className="profile-comment" key={item.id}><div className="profile-row-heading"><Link className="text-link" href={`/${locale}/games/${item.gameId}`}>{item.gameTitle}</Link><strong>{item.rating} / 5</strong></div>
        <p className="user-text">{item.body}</p><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(locale)}</time></article>;
      if ("kind" in item) return <article className="profile-activity" key={`${item.kind}:${item.id}`}><span aria-hidden className="profile-timeline-dot" /><div><small>{t[item.kind]}</small><Link href={`/${locale}/games/${item.gameId}`}>{item.gameTitle}</Link><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString(locale)}</time></div></article>;
      return null;
    })}
    <MoreButton locale={locale} cursor={preview ? null : page.data?.nextCursor} loading={page.loading} more={page.more} />
  </section>;
}
