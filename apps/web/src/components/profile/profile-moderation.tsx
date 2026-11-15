"use client";
/* Protected moderation media must be fetched directly with the moderator's cookie. */
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useCursorPage } from "@/lib/use-cursor-page";
import { profileHref, type ProfileReport } from "@/lib/profile";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "../auth-provider";
import { StudioDialog } from "../studio-dialog";
import { MoreButton, ProfileEmpty, ProfileFailure } from "./profile-ui";

export function ProfileModeration({ locale }: { locale: Locale }) {
  const { session } = useAuth();
  return session?.user?.roles.some(role => role === "ADMIN" || role === "MODERATOR")
    ? <ReportQueue key={session.user.id} identity={session.user.id} locale={locale} /> : null;
}
function ReportQueue({ identity, locale }: { identity: string; locale: Locale }) {
  const t = profileWords(locale), page = useCursorPage<ProfileReport>("/admin/profile-reports", identity);
  const [selection, setSelection] = useState<{ report: ProfileReport; action: "HIDE" | "DISMISS" }>();
  const [reason, setReason] = useState(""), [restoreId, setRestoreId] = useState(""), [restoreReason, setRestoreReason] = useState("");
  const [restoreOpen, setRestoreOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [message, setMessage] = useState("");
  async function submit(restore = false) {
    setBusy(true); setError(undefined); setMessage("");
    try {
      await api(restore ? `/admin/profiles/${restoreId.trim()}/restore` : `/admin/profile-reports/${selection!.report.id}/resolve`, {
        method: "POST", body: JSON.stringify(restore ? { reason: restoreReason.trim() } : { action: selection!.action, reason: reason.trim() }),
      });
      setSelection(undefined); setRestoreOpen(false); setRestoreReason(""); page.reload(); setMessage(t.done);
    } catch (error) { setError(error); } finally { setBusy(false); }
  }
  return <section className="profile-panel"><div className="profile-section-heading"><h2>{t.moderation}</h2><button className="button secondary" onClick={() => { setError(undefined); setRestoreOpen(true); }}>{t.restore}</button></div>
    {message && <p className="notice success" role="status">{message}</p>}
    {page.error && <ProfileFailure locale={locale} error={page.error} retry={page.retry} />}
    {page.data?.items.length === 0 && <ProfileEmpty locale={locale}>{t.noReports}</ProfileEmpty>}
    {page.data?.items.map(report => <article className="profile-comment" key={report.id}>
      <div className="profile-row-heading"><strong>{report.kind === "PROFILE" ? t.profile : t.comments}</strong><time dateTime={report.createdAt}>{new Date(report.createdAt).toLocaleString(locale)}</time></div>
      <p><strong>{t.reportReason}:</strong> {report.reason}</p><blockquote className="user-text">{report.content}</blockquote>
      <div className="profile-report-media">{[report.avatarUrl, report.bannerUrl].filter(Boolean).map(url => <a key={url} href={url!} target="_blank" rel="noopener noreferrer"><img src={url!} loading="lazy" alt={t.reportContent} /></a>)}</div>
      {report.kind === "PROFILE" && <Link className="text-link" href={profileHref(locale, report.targetId)}>{t.profile}</Link>}
      {report.hidden && <span className="profile-chip">{t.hidden}</span>}
      <div className="profile-actions">{(["HIDE", "DISMISS"] as const).map(action => <button className="button secondary" key={action} onClick={() => { setReason(""); setError(undefined); setSelection({ report, action }); }}>{action === "HIDE" ? t.hide : t.dismiss}</button>)}</div>
    </article>)}
    <MoreButton locale={locale} cursor={page.data?.nextCursor} loading={page.loading} more={page.more} />
    <StudioDialog open={!!selection} title={selection?.action === "HIDE" ? t.hide : t.dismiss} closeLabel={t.close} onClose={() => { if (!busy) setSelection(undefined); }}>
      <form onSubmit={e => { e.preventDefault(); void submit(); }}><label>{t.resolutionReason}<textarea value={reason} onChange={e => setReason(e.target.value)} required maxLength={500} rows={3} /></label>
        {error !== undefined && <ProfileFailure locale={locale} error={error} />}<button className="button primary" disabled={busy || !reason.trim()}>{busy ? t.loading : t.confirm}</button></form>
    </StudioDialog>
    <StudioDialog open={restoreOpen} title={t.restore} description={t.restoreHelp} closeLabel={t.close} onClose={() => { if (!busy) setRestoreOpen(false); }}>
      <form onSubmit={e => { e.preventDefault(); void submit(true); }}><label>{t.target}<input required pattern="[0-9a-fA-F-]{36}" value={restoreId} onChange={e => setRestoreId(e.target.value)} /></label>
        <label>{t.reason}<textarea required maxLength={500} rows={3} value={restoreReason} onChange={e => setRestoreReason(e.target.value)} /></label>
        {error !== undefined && <ProfileFailure locale={locale} error={error} />}<button className="button primary" disabled={busy || !restoreReason.trim()}>{busy ? t.loading : t.restore}</button></form>
    </StudioDialog>
  </section>;
}
