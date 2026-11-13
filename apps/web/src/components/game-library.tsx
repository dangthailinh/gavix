"use client";
import { useState } from "react";
import Link from "next/link";
import { Bookmark, Gamepad2 } from "lucide-react";
import type { components } from "@gavix/api-contract";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import { communityWords } from "@/lib/community-i18n";
import type { Locale } from "@/lib/i18n";
import { AccountGate } from "./account";
export function LibraryPage({ locale }: { locale: Locale }) {
  return <AccountGate locale={locale}>{user => <LibraryContent key={user.id} locale={locale} />}</AccountGate>;
}
function LibraryContent({ locale }: { locale: Locale }) {
  const t = communityWords(locale), [tab, setTab] = useState<"library" | "following">("library");
  const [page, setPage] = useState(0), [busy, setBusy] = useState(false), [failure, setFailure] = useState(false);
  const library = useResource<components["schemas"]["LibraryPage"]>(tab === "library" ? `/me/library?page=${page}` : null);
  const following = useResource<components["schemas"]["FollowingPage"]>(tab === "following" ? `/me/following?page=${page}` : null);
  const resource = tab === "library" ? library : following;
  async function remove(id: string) {
    setBusy(true); setFailure(false);
    try { await api(`/me/${tab}/${id}`, { method: "DELETE" }); resource.reload(); }
    catch { setFailure(true); } finally { setBusy(false); }
  }
  return <section className="content-width game-library"><div className="page-heading"><span className="eyebrow">GAVIX</span><h1>{t.library}</h1></div>
    <div className="library-tabs"><button className={tab === "library" ? "active" : ""} aria-pressed={tab === "library"} onClick={() => { setTab("library"); setPage(0); }}>{t.library}</button><button className={tab === "following" ? "active" : ""} aria-pressed={tab === "following"} onClick={() => { setTab("following"); setPage(0); }}>{t.developers}</button></div>
    {(failure || resource.error) && <p className="notice error" role="alert">{t.error}<button onClick={() => { setFailure(false); resource.reload(); }}>{t.retry}</button></p>}
    {!resource.data && !resource.error && <p role="status">{t.loading}</p>}
    {resource.data?.items.length === 0 && <div className="catalog-empty"><Bookmark size={32} /><div><h2>{tab === "library" ? t.emptyLibrary : t.noFollowing}</h2><p>{t.libraryHelp}</p><Link className="text-link" href={`/${locale}`}>{t.back} →</Link></div></div>}
    {tab === "library" && library.data?.items.map(game => <article className="release-row library-row" key={game.gameId}><Gamepad2 size={32} /><div><h2>{game.available ? <Link href={`/${locale}/games/${game.gameId}`}>{game.title}</Link> : game.title}</h2><p className="muted">{game.available ? game.platform : t.unavailable}</p></div><button className="button ghost" disabled={busy} onClick={() => void remove(game.gameId)}>{t.remove}</button></article>)}
    {tab === "following" && following.data?.items.map(item => <article className="release-row library-row" key={item.creator.id}><div><h2>{item.creator.displayName}</h2><p className="muted">@{item.creator.handle}</p><p className="user-text">{item.creator.bio}</p></div><button className="button ghost" disabled={busy} onClick={() => void remove(item.creator.id)}>{t.unfollow}</button></article>)}
    {(page > 0 || resource.data?.hasMore) && <div className="form-actions"><button className="button ghost" disabled={!page || busy} onClick={() => setPage(page - 1)}>{t.previous}</button><button className="button ghost" disabled={!resource.data?.hasMore || busy} onClick={() => setPage(page + 1)}>{t.next}</button></div>}
  </section>;
}
