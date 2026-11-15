"use client";
import { useState } from "react";
import Link from "next/link";
import type { components } from "@gavix/api-contract";
import { api, ApiError, type Account } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import { communityWords } from "@/lib/community-i18n";
import type { Locale } from "@/lib/i18n";
type Entry = components["schemas"]["CommunityEntry"];
type Page = components["schemas"]["CommunityPage"];
export function communityError(error: unknown, locale: Locale) {
  const t = communityWords(locale);
  return error instanceof ApiError ? error.status === 429 ? t.slow : error.code === "CONTENT_HIDDEN" ? t.hidden : error.code === "VERIFIED_ACCOUNT_REQUIRED" ? t.verified : t.error : t.error;
}
export function GameCommunity({ locale, game, creator, user, myReview, changed }: { locale: Locale; game: string; creator: string; user?: Account; myReview?: Entry | null; changed: () => void }) {
  return <div className="community-columns">
    <Discussion key={`${game}:review:${user?.id}`} kind="review" locale={locale} game={game} creator={creator} user={user} myReview={myReview} changed={changed} />
    <Discussion key={`${game}:comment:${user?.id}`} kind="comment" locale={locale} game={game} creator={creator} user={user} changed={changed} />
  </div>;
}
function Discussion({ kind, locale, game, creator, user, myReview, changed }: { kind: "review" | "comment"; locale: Locale; game: string; creator: string; user?: Account; myReview?: Entry | null; changed: () => void }) {
  const t = communityWords(locale), [page, setPage] = useState(0);
  const { data, error, reload } = useResource<Page>(`/games/${game}/${kind}s?page=${page}`, user?.id);
  const [busy, setBusy] = useState(false), [failure, setFailure] = useState("");
  const allowed = user?.emailVerified && (kind === "comment" || user.id !== creator);
  async function submit(form: HTMLFormElement) {
    setBusy(true); setFailure(""); const values = new FormData(form);
    try {
      await api(`/games/${game}/${kind}s${kind === "review" ? "/me" : ""}`, { method: kind === "review" ? "PUT" : "POST", body: JSON.stringify({ body: values.get("body"), ...(kind === "review" ? { rating: Number(values.get("rating")) } : {}) }) });
      if (kind === "comment") form.reset(); setPage(0); reload(); changed();
    } catch (ex) { setFailure(communityError(ex, locale)); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    setBusy(true); setFailure("");
    try { await api(`/community/${kind}/${id}`, { method: "DELETE" }); reload(); changed(); }
    catch (ex) { setFailure(communityError(ex, locale)); } finally { setBusy(false); }
  }
  return <section className="community-panel"><h2>{kind === "review" ? t.reviews : t.comments}</h2>
    {user && !user.emailVerified && <p className="notice">{t.verified}</p>}
    {kind === "review" && user?.id === creator && <p className="muted">{t.selfReview}</p>}
    {allowed && <form key={kind === "review" ? `${myReview?.id}:${myReview?.body}:${myReview?.rating}` : "comment"} onSubmit={event => { event.preventDefault(); void submit(event.currentTarget); }}>
      <fieldset disabled={busy}>
        {kind === "review" && <label>{t.rating}<select name="rating" defaultValue={myReview?.rating ?? 5}>{[5, 4, 3, 2, 1].map(rating => <option key={rating} value={rating}>{rating} / 5</option>)}</select></label>}
        <label>{kind === "review" ? t.reviewBody : t.commentBody}<textarea name="body" required minLength={1} maxLength={2000} rows={3} defaultValue={kind === "review" ? myReview?.body ?? "" : ""} /></label>
        <button className="button secondary" type="submit">{busy ? t.loading : kind === "review" ? t.update : t.submit}</button>
      </fieldset>
    </form>}
    {failure && <p role="alert" className="notice error">{failure}</p>}
    {error ? <p className="notice error" role="alert">{t.error} <button onClick={reload}>{t.retry}</button></p> : !data ? <p role="status">{t.loading}</p> : <>
      {!data.items.length && <p className="muted">{kind === "review" ? t.noReviews : t.noComments}</p>}
      {data.items.map(entry => <article className="community-entry" key={entry.id}>
        <div className="entry-heading"><Link className="text-link" href={`/${locale}/profiles/${entry.author.id}`}><strong>{entry.author.displayName}</strong> <span className="muted">@{entry.author.handle}</span></Link>{entry.rating !== null && <span className="rating-score">{entry.rating} / 5</span>}</div>
        <p className="user-text">{entry.body}</p><time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB")}</time>
        <div className="entry-actions">{entry.author.id === user?.id && <button disabled={busy} onClick={() => void remove(entry.id)}>{t.delete}</button>}
          {user?.emailVerified && entry.author.id !== user.id && <ReportForm locale={locale} kind={kind} id={entry.id} />}</div>
      </article>)}
      {(page > 0 || data.hasMore) && <div className="form-actions"><button className="button ghost" disabled={!page} onClick={() => setPage(page - 1)}>{t.previous}</button><button className="button ghost" disabled={!data.hasMore} onClick={() => setPage(page + 1)}>{t.next}</button></div>}
    </>}
  </section>;
}
function ReportForm({ locale, kind, id }: { locale: Locale; kind: string; id: string }) {
  const t = communityWords(locale), [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  async function submit(form: HTMLFormElement) {
    setBusy(true); setMessage("");
    try { await api("/community/reports", { method: "POST", body: JSON.stringify({ kind, targetId: id, reason: new FormData(form).get("reason") }) }); setOpen(false); setMessage(t.reportSent); }
    catch (ex) { setMessage(communityError(ex, locale)); } finally { setBusy(false); }
  }
  return <div className="report-form">{!open && !message && <button onClick={() => setOpen(true)}>{t.report}</button>}
    {message && <p role="status">{message}</p>}
    {open && <form onSubmit={e => { e.preventDefault(); void submit(e.currentTarget); }}><label>{t.reportReason}<textarea name="reason" required maxLength={500} rows={2} /></label><button disabled={busy} type="submit">{t.submit}</button><button type="button" disabled={busy} onClick={() => setOpen(false)}>{t.cancel}</button></form>}
  </div>;
}
