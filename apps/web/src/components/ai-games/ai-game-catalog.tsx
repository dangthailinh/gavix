"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, Gamepad2, Play, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { canPlayAi, type AiGamePage } from "@/lib/ai-games";
import { aiError, aiWords } from "@/lib/ai-games-i18n";
import { storeWords } from "@/lib/store-i18n";
import type { Locale } from "@/lib/i18n";
import { GameSpotlight } from "../game-spotlight";
import { AiGameImage } from "./ai-game-image";
import "@/app/styles/ai-games.css";
import "@/app/styles/storefront-refresh.css";

// A new URL owns its own request state, filters and selected spotlight.
export function AiGameCatalog(props: { locale: Locale; query: string }) {
  return <AiGameCatalogContent key={`${props.locale}:${props.query}`} {...props} />;
}

function AiGameCatalogContent({ locale, query }: { locale: Locale; query: string }) {
  const t = aiWords(locale);
  const s = storeWords(locale);
  const params = new URLSearchParams(query);
  const filtered = ["q", "genre", "model", "source", "state"].some(key => params.has(key));
  const [data, setData] = useState<AiGamePage>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api<AiGamePage>(`/ai-games?${query}`, { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(e => { if (!controller.signal.aborted) setError(aiError(e, locale)); });
    return () => controller.abort();
  }, [query, attempt, locale]);
  function pageHref(page: number) {
    const next = new URLSearchParams(query);
    next.set("page", String(page));
    return `/${locale}/ai-games?${next}`;
  }
  return <div className="content-width ai-page ai-store">
    <header className="ai-heading"><div><h1>{t.title}</h1><p>{s.intro}</p></div></header>
    {data && !filtered && data.page === 0 && <GameSpotlight locale={locale} games={data.items.slice(0, 4).map(game => ({
      id: game.id, title: game.title, description: game.description, creator: game.creator,
      thumbnailUrl: game.thumbnailUrl, href: `/${locale}/ai-games/${game.id}`,
      action: canPlayAi(game) ? t.play : t.viewDetails, category: game.genres[0],
    }))} />}
    <section className="ai-browse" aria-labelledby="ai-browse-heading">
      <div className="ai-browse-heading"><h2 id="ai-browse-heading">{filtered ? s.results : s.collection}</h2>
        {query && <a href={`/${locale}/ai-games`} className="text-link">{t.clear}</a>}
      </div>
      <details className="ai-filter-panel" open={filtered}>
        <summary><SlidersHorizontal size={17} />{s.filters}<ChevronDown size={16} /></summary>
        <form className="ai-filters" role="search" action={`/${locale}/ai-games`} method="get">
          <label>{t.search}<input name="q" type="search" maxLength={100} defaultValue={params.get("q") ?? ""} /></label>
          <label>{t.genre}<input name="genre" maxLength={80} defaultValue={params.get("genre") ?? ""} /></label>
          <label>{t.model}<input name="model" maxLength={80} defaultValue={params.get("model") ?? ""} /></label>
          <label>{t.source}<select name="source" defaultValue={params.get("source") ?? ""}><option value="">{t.all}</option><option value="TRYAIGAME">TryAIgame</option><option value="AI8GAMES">AI8Games</option></select></label>
          <button className="button secondary">{t.filter}</button>
        </form>
      </details>
      {error ? <div className="ai-empty" role="alert"><p>{error}</p><button className="button secondary" onClick={() => { setError(""); setAttempt(v => v + 1); }}>{t.retry}</button></div>
        : !data ? <div className="ai-empty" role="status" aria-busy="true"><Gamepad2 size={32} /><p>{t.loading}</p></div>
          : data.items.length === 0 ? <div className="ai-empty"><Gamepad2 size={36} /><p>{t.empty}</p><a className="text-link" href={`/${locale}/ai-games`}>{t.clear}</a></div>
            : <div className="ai-grid">{data.items.map((game, i) => <a className="ai-card" key={game.id} href={`/${locale}/ai-games/${game.id}`}>
              <AiGameImage src={game.thumbnailUrl} fallback={t.imageUnavailable} eager={i < 3}
                sizes="(max-width: 760px) 46vw, (max-width: 1100px) 30vw, 290px" />
              <div className="ai-card-body"><p className="ai-card-genre">{game.genres[0] || s.browser}</p><h3>{game.title}</h3>
                <p className="ai-card-creator">{game.creator}</p>
                <span className="ai-card-action"><Play size={13} />{canPlayAi(game) ? t.play : t.viewDetails}<ArrowRight size={14} /></span>
              </div>
            </a>)}</div>}
      {data && !error && <nav className="ai-pagination" aria-label={t.page}>
        {data.page > 0 && <a className="button secondary" href={pageHref(data.page - 1)}><ArrowLeft size={16} />{t.previous}</a>}
        <span>{t.page} {data.page + 1}</span>
        {data.hasMore && <a className="button secondary" href={pageHref(data.page + 1)}>{t.next}<ArrowRight size={16} /></a>}
      </nav>}
    </section>
  </div>;
}
