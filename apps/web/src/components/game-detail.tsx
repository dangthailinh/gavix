"use client";
import { useState } from "react";
import Link from "next/link";
import { Download, Bookmark, UserPlus, Gamepad2 } from "lucide-react";
import type { components } from "@gavix/api-contract";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import { communityWords } from "@/lib/community-i18n";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "./auth-provider";
import { GamePlayer } from "./game-player";
import { GameProgression } from "./progression/game-progression";
import { GamePresentationView } from "./game-presentation";
import { GameCommunity, communityError } from "./game-community";
export function GameDetail({ locale, id, gameOrigin }: { locale: Locale; id: string; gameOrigin: string | null }) {
  const t = communityWords(locale), { session } = useAuth(), user = session?.authenticated ? session.user ?? undefined : undefined;
  const detail = useResource<components["schemas"]["GameDetail"]>(`/games/${id}`, user?.id);
  const ratings = useResource<components["schemas"]["RatingSummary"]>(`/games/${id}/ratings`);
  const own = useResource<components["schemas"]["GameUserState"]>(user ? `/me/games/${id}` : null, user?.id);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  function changed() { own.reload(); ratings.reload(); }
  async function mutate(path: string, remove: boolean) {
    setBusy(true); setError("");
    try { await api(path, { method: remove ? "DELETE" : "PUT" }); own.reload(); }
    catch (ex) { setError(communityError(ex, locale)); } finally { setBusy(false); }
  }
  if (detail.error) return <section className="content-width game-detail"><h1>{detail.error.status === 404 ? t.notFound : t.error}</h1><button className="button secondary" onClick={() => { detail.reload(); ratings.reload(); own.reload(); }}>{t.retry}</button><Link href={`/${locale}`}>{t.back}</Link></section>;
  if (!detail.data) return <p className="content-width page-loading" role="status">{t.loading}</p>;
  const { release, creator, playUrl } = detail.data;
  return <div className="content-width game-detail">
    <Link className="text-link" href={`/${locale}`}>← {t.back}</Link>
    <div className="game-overview"><div className="game-art" aria-hidden="true"><Gamepad2 size={100} strokeWidth={1} /><span>{release.platform}</span></div>
      <div><h1>{release.title}</h1><p className="user-text">{release.description}</p><p>{t.by} <Link className="text-link" href={`/${locale}/profiles/${creator.id}`}><strong>{creator.displayName}</strong> <span className="muted">@{creator.handle}</span></Link></p>
        <div className="tags"><span>{release.platform}</span><span>{release.versionLabel}</span><span>{(release.bytes / 1048576).toFixed(1)} MiB</span></div>
        <p className="rating-summary">{ratings.error ? <>{t.error} <button className="text-link" onClick={ratings.reload}>{t.retry}</button></> : ratings.data ? ratings.data.count ? `${ratings.data.average.toFixed(1)} / 5 · ${ratings.data.count} ${t.ratingCount}` : t.noRating : t.loading}</p>
        <div className="game-actions"><a className="button primary" href={`/api/v1/games/${id}/download`} target="_blank" rel="noopener noreferrer"><Download size={16} />{t.download}</a>
          {user ? <><button className="button secondary" disabled={busy || !own.data} aria-pressed={own.data?.saved ?? false} onClick={() => void mutate(`/me/library/${id}`, own.data?.saved ?? false)}><Bookmark size={16} />{own.data?.saved ? t.saved : t.save}</button>
            {user.id !== creator.id && <button className="button ghost" disabled={busy || !own.data || !user.emailVerified} aria-pressed={own.data?.following ?? false} onClick={() => void mutate(`/me/following/${creator.id}`, own.data?.following ?? false)}><UserPlus size={16} />{own.data?.following ? t.unfollow : t.follow}</button>}</>
            : <Link className="button secondary" href={`/${locale}/login`}>{t.login}</Link>}
        </div>{(error || own.error) && <p role="alert" className="notice error">{error || t.error}<button onClick={own.reload}>{t.retry}</button></p>}
      </div></div>
    {release.platform === "HTML5" && <GamePlayer key={release.id} gameId={id} locale={locale} title={release.title} release={release.id} url={playUrl} origin={gameOrigin} entry={release.entryPoint} />}
    {release.platform === "HTML5" && <GameProgression gameId={id} locale={locale} />}
    <GamePresentationView locale={locale} presentation={release.presentation}/>
    {(!user || own.data || own.error) && <GameCommunity locale={locale} game={id} creator={creator.id} user={own.error ? undefined : user} myReview={own.data?.myReview} changed={changed} />}
  </div>;
}
