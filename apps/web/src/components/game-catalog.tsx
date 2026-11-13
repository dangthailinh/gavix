"use client";

import Link from "next/link";
import { communityWords } from "@/lib/community-i18n";
import { useEffect, useState } from "react";
import { Download, Gamepad2 } from "lucide-react";
import { api } from "@/lib/api";
import { words, type Locale } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import type { ReleasePage } from "@/lib/drive-upload";

export function GameCatalog({ locale, search, category, type }: { locale: Locale; search: string; category?: string; type: string }) {
  const t = driveWords(locale), common = words(locale);
  const [data, setData] = useState<ReleasePage>();
  const [failed, setFailed] = useState(false);
  const [page, setPage] = useState(0);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const params = new URLSearchParams({ q: search, category: category ?? "", type, page: String(page) });
    void api<ReleasePage>(`/games?${params}`, { signal: abort.signal }).then(setData).catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, [search, category, type, page, reload]);
  function move(next: number) { setData(undefined); setFailed(false); setPage(next); }
  if (failed) return <div className="catalog-empty" role="alert"><p>{common.unavailable}</p><button className="button secondary" onClick={() => { setFailed(false); setReload(reload + 1); }}>{common.retry}</button></div>;
  if (!data) return <p className="catalog-empty" role="status">{common.loading}</p>;
  return <>
    {!data.items.length ? <div className="catalog-empty"><Gamepad2 size={32} /><div><h2>{search || category || type ? common.noResults : t.noGames}</h2><p>{search || category || type ? common.noResultsText : common.noGamesText}</p></div></div>
      : <div className="release-list">{data.items.map((game) => <article className="release-row catalog-game" key={game.id}>
        <div className="download-cover" aria-hidden="true"><Gamepad2 size={42} strokeWidth={1.2} /></div>
        <div className="catalog-game-body"><h2><Link href={`/${locale}/games/${game.gameId}`}>{game.title}</Link></h2><p>{game.description}</p><div className="tags"><span>{game.platform}</span><span>{game.versionLabel}</span><span>{(game.bytes / 1048576).toFixed(1)} MiB</span>{game.aiAssisted && <span>AI assisted</span>}</div>
          <Link className="button secondary" href={`/${locale}/games/${game.gameId}`}>{communityWords(locale).details}</Link><a className="button primary" href={`/api/v1/games/${game.gameId}/download`} target="_blank" rel="noopener noreferrer"><Download size={16} />{t.download}</a><small>{t.downloadNote}</small>
        </div>
      </article>)}</div>}
    {(page > 0 || data.hasMore) && <div className="form-actions"><button className="button ghost" disabled={!page} onClick={() => move(page - 1)}>{t.previous}</button><button className="button ghost" disabled={!data.hasMore} onClick={() => move(page + 1)}>{t.next}</button></div>}
  </>;
}
