"use client";

import { studioWords } from "@/lib/studio-experience-i18n";
import { GamePresentationView } from "./game-presentation";
import { StudioPrivatePreview } from "./studio-private-preview";
import { DesktopModeration } from "./desktop-moderation";
import { CommunityModeration } from "./community-moderation";
import { ProfileModeration } from "./profile/profile-moderation";
import { useEffect, useState } from "react";
import { AccountGate } from "./account";
import { api, type Account } from "@/lib/api";
import { type Locale, words } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import type { ReleasePage } from "@/lib/drive-upload";

export function GameModeration({ locale, origin=null }: { locale: Locale; origin?:string|null }) {
  return <AccountGate locale={locale}>{(user) => <Queue key={user.id} locale={locale} user={user} origin={origin}/>}</AccountGate>;
}
function Queue({ locale, user,origin }: { locale: Locale; user: Account;origin:string|null }) {
  const t = driveWords(locale);
  const allowed = user.roles.some((role) => role === "ADMIN" || role === "MODERATOR");
  const [data, setData] = useState<ReleasePage>();
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notes,setNotes]=useState<Record<string,string>>({});
  useEffect(() => {
    if (!allowed) return;
    const abort = new AbortController();
    void api<ReleasePage>(`/admin/game-builds?page=${page}`, { signal: abort.signal }).then(setData).catch(() => { if (!abort.signal.aborted) setError(true); });
    return () => abort.abort();
  }, [allowed, page, revision]);
  async function review(id: string, approve: boolean) {
    if (!window.confirm(approve ? t.confirmApprove : t.confirmDelete)) return;
    setBusy(true); setError(false);
    try { await api(`/admin/game-builds/${id}/review`, { method: "POST", body: JSON.stringify({ approve, note: notes[id]??"" }) }); setData(undefined); setRevision(revision + 1); }
    catch { setError(true); } finally { setBusy(false); }
  }
  if (!allowed) return <section className="center-state"><p>{t.denied}</p></section>;
  return <section className="content-width drive-studio"><div className="page-heading"><h1>{t.moderation}</h1><p>{t.reviewNote}</p></div>
    {error && <p role="alert" className="notice error">{t.error}</p>}
    <button className="button secondary" disabled={busy} onClick={() => { setError(false); setData(undefined); setRevision(revision + 1); }}>{t.refresh}</button>
    {!data && !error && <p role="status">{words(locale).loading}</p>}
    {data?.items.length === 0 && <p className="catalog-empty">{t.noPending}</p>}
    <div className="release-list">{data?.items.map((build) => <article className="release-row" key={build.id}>
      <div><h2>{build.title} · {build.versionLabel}</h2><p>{build.description}</p><p>{build.platform} · {build.fileName} · {(build.bytes / 1048576).toFixed(1)} MiB</p><code className="release-checksum">SHA-256: {build.sha256}</code><small>{build.id}</small></div>
      <div className="release-actions moderation-actions"><GamePresentationView locale={locale} presentation={build.presentation}/>{build.htmlReady && <StudioPrivatePreview locale={locale} origin={origin} build={build}/>}<label>{studioWords(locale).reviewNote}<textarea maxLength={1000} value={notes[build.id]??""} onChange={e=>setNotes({...notes,[build.id]:e.target.value})}/></label><button className="button primary" disabled={busy} onClick={() => void review(build.id, true)}>{t.approve}</button><button className="button secondary" disabled={busy} onClick={() => void review(build.id, false)}>{t.reject}</button></div>
    </article>)}</div>
    <div className="form-actions"><button className="button ghost" disabled={!page || busy} onClick={() => { setData(undefined); setPage(page - 1); }}>{t.previous}</button><button className="button ghost" disabled={!data?.hasMore || busy} onClick={() => { setData(undefined); setPage(page + 1); }}>{t.next}</button></div>
    <DesktopModeration locale={locale} />
    <CommunityModeration locale={locale} />
    <ProfileModeration locale={locale} />
  </section>;
}
