"use client";
import { useState } from "react";
import type { components } from "@gavix/api-contract";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import { communityWords } from "@/lib/community-i18n";
import type { Locale } from "@/lib/i18n";
export function CommunityModeration({ locale }: { locale: Locale }) {
  const t = communityWords(locale), [page, setPage] = useState(0), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const { data, error, reload } = useResource<components["schemas"]["ReportPage"]>(`/admin/community/reports?page=${page}`);
  async function resolve(id: string, hide: boolean) {
    setBusy(true); setFailed(false);
    try { await api(`/admin/community/reports/${id}`, { method: "POST", body: JSON.stringify({ hide }) }); reload(); }
    catch { setFailed(true); } finally { setBusy(false); }
  }
  return <section className="community-panel"><h2>{t.reports}</h2>
    {(error || failed) && <p role="alert" className="notice error">{t.error}<button onClick={() => { setFailed(false); reload(); }}>{t.retry}</button></p>}
    {!data && !error && <p role="status">{t.loading}</p>}
    {data?.items.length === 0 && <p>{t.noReports}</p>}
    {data?.items.map(report => <article className="community-entry" key={report.id}><p className="user-text">{report.body}</p><p><strong>{t.reportReason}:</strong> {report.reason}</p><div className="form-actions"><button className="button secondary" disabled={busy} onClick={() => void resolve(report.id, true)}>{t.hide}</button><button className="button ghost" disabled={busy} onClick={() => void resolve(report.id, false)}>{t.dismiss}</button></div></article>)}
    {(page > 0 || data?.hasMore) && <div className="form-actions"><button className="button ghost" disabled={!page || busy} onClick={() => setPage(page - 1)}>{t.previous}</button><button className="button ghost" disabled={!data?.hasMore || busy} onClick={() => setPage(page + 1)}>{t.next}</button></div>}
  </section>;
}
