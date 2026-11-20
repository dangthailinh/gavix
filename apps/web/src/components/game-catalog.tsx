"use client";

import { offlineForGame, offlineWords } from "@/lib/offline-ai";
import { PreviewTrigger } from "./game-preview";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Download, Gamepad2, Play } from "lucide-react";
import { api } from "@/lib/api";
import { words, type Locale } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import { communityWords } from "@/lib/community-i18n";
import { aiWords } from "@/lib/ai-games-i18n";
import type { DiscoveryPage } from "@/lib/discovery";
import { AiGameImage } from "./ai-games/ai-game-image";
import "@/app/styles/ai-games.css";

export function GameCatalog({ locale, search, category, type, sort = "newest" }: {
  locale: Locale; search: string; category?: string; type: string; sort?: string;
}) {
  const t = driveWords(locale), common = words(locale), ai = aiWords(locale);
  const [data, setData] = useState<DiscoveryPage>();
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const params = new URLSearchParams({ q: search, genre: category ?? "", type, sort, page: String(page) });
    void api<DiscoveryPage>(`/discovery/games?${params}`, { signal: abort.signal }).then(setData)
      .catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, [search, category, type, sort, page, reload]);
  function move(next: number) { setData(undefined); setFailed(false); setPage(next); }
  if (failed) return <div className="catalog-empty" role="alert"><p>{common.unavailable}</p><button className="button secondary" onClick={() => { setFailed(false); setReload(v => v + 1); }}>{common.retry}</button></div>;
  if (!data) return <p className="catalog-empty" role="status">{common.loading}</p>;
  return <>
    {!data.items.length ? <div className="catalog-empty"><Gamepad2 size={32} /><div><h2>{search || category || type ? common.noResults : t.noGames}</h2><p>{search || category || type ? common.noResultsText : common.noGamesText}</p></div></div>
      : <div className="release-list">{data.items.map((game, index) => {
        const external = game.kind === "AI";
        const desktop = external && offlineForGame(game);
        const href = `/${locale}/${external ? "ai-games" : "games"}/${game.gameId}`;
        return <PreviewTrigger className="catalog-preview" key={`${game.kind}:${game.id}`} locale={locale} game={{
          title: game.title, href, description: game.description || undefined, genre: game.genres[0],
          platform: game.platform === "HTML5" ? common.browser : game.platform,
        }}><article className="release-row catalog-game discovery-game">
          <a className="discovery-cover" href={href} aria-label={game.title}><AiGameImage src={game.thumbnailUrl} fallback={ai.imageUnavailable} eager={index < 2} /></a>
          <div className="catalog-game-body"><h2><a href={href}>{game.title}</a></h2>
            <p className="ai-muted">{[game.genres[0], game.platform === "HTML5" ? common.browser : game.platform].filter(Boolean).join(" · ")}</p>
            {external || game.platform === "HTML5"
              ? <a className="button primary" href={href}><Play size={16} />{external && !game.playInPage ? ai.viewDetails : ai.play}</a>
              : <><Link className="button secondary" href={href}>{communityWords(locale).details}</Link><a className="button primary" href={`/api/v1/games/${game.gameId}/download`} target="_blank" rel="noopener noreferrer"><Download size={16} />{t.download}</a></>}
            {desktop && <a className="button secondary" href={`/${locale}/offline-games?game=${desktop.slug}`}><Download size={16}/>{offlineWords[locale].view}</a>}
          </div>
        </article></PreviewTrigger>;
      })}</div>}
    {(page > 0 || data.hasMore) && <nav className="form-actions" aria-label={ai.page}><button className="button ghost" disabled={!page} onClick={() => move(page - 1)}>{t.previous}</button><span>{ai.page} {page + 1}</span><button className="button ghost" disabled={!data.hasMore} onClick={() => move(page + 1)}>{t.next}</button></nav>}
  </>;
}
