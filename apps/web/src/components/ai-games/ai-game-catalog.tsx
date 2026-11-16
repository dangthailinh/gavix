"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Gamepad2, Play } from "lucide-react";
import { api } from "@/lib/api";
import { canPlayAi, type AiGamePage } from "@/lib/ai-games";
import { aiError, aiWords } from "@/lib/ai-games-i18n";
import type { Locale } from "@/lib/i18n";
import { AiGameImage } from "./ai-game-image";
import "@/app/styles/ai-games.css";

export function AiGameCatalog({ locale, query }: { locale: Locale; query: string }) {
  const t = aiWords(locale);
  const params = new URLSearchParams(query);
  const [data, setData] = useState<AiGamePage>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api<AiGamePage>(`/ai-games?${query}`, { signal: controller.signal }).then(setData).catch(e => { if (!controller.signal.aborted) setError(aiError(e, locale)); });
    return () => controller.abort();
  }, [query, attempt, locale]);
  function pageHref(page: number) { const next = new URLSearchParams(query); next.set("page", String(page)); return `/${locale}/ai-games?${next}`; }
  return <div className="content-width ai-page">
    <header className="ai-heading"><div><h1>{t.title}</h1><p>{t.intro}</p></div></header>
    <form className="ai-filters" role="search" action={`/${locale}/ai-games`} method="get">
      <label>{t.search}<input name="q" type="search" maxLength={100} defaultValue={params.get("q") ?? ""} /></label>
      <label>{t.genre}<input name="genre" maxLength={80} defaultValue={params.get("genre") ?? ""} /></label>
      <label>{t.model}<input name="model" maxLength={80} defaultValue={params.get("model") ?? ""} /></label>
      <label>{t.source}<select name="source" defaultValue={params.get("source") ?? ""}><option value="">{t.all}</option><option value="TRYAIGAME">TryAIgame</option><option value="AI8GAMES">AI8Games</option></select></label>
      <button className="button secondary">{t.filter}</button>{query && <a href={`/${locale}/ai-games`} className="text-link">{t.clear}</a>}
    </form>
    {error ? <div className="ai-empty" role="alert"><p>{error}</p><button className="button secondary" onClick={() => { setError(""); setAttempt(v => v + 1); }}>{t.retry}</button></div>
      : !data ? <p className="ai-empty" role="status">{t.loading}</p> : data.items.length === 0 ? <div className="ai-empty"><Gamepad2 size={36} /><p>{t.empty}</p></div>
        : <div className="ai-grid">{data.items.map((game, i) => <a className="ai-card" key={game.id} href={`/${locale}/ai-games/${game.id}`}>
          <AiGameImage src={game.thumbnailUrl} fallback={t.imageUnavailable} eager={i < 3} /><div className="ai-card-body"><p className="ai-muted">{game.genres.join(", ") || "Browser"}</p><h2>{game.title}</h2>
            <p>{game.creator}</p><div className="ai-card-bottom"><span className="ai-muted">{game.models.join(", ")}</span><span className="text-link"><Play size={14} />{canPlayAi(game) ? t.play : t.viewDetails}</span></div></div>
        </a>)}</div>}
    {data && <nav className="ai-pagination" aria-label={t.page}>{data.page > 0 && <a className="button secondary" href={pageHref(data.page - 1)}><ArrowLeft size={16} />{t.previous}</a>}<span>{t.page} {data.page + 1}</span>{data.hasMore && <a className="button secondary" href={pageHref(data.page + 1)}>{t.next}<ArrowRight size={16} /></a>}</nav>}
  </div>;
}
