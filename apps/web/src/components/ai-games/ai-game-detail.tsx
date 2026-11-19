"use client";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import { aiCreatorName, safeCreatorUrl, type AiGame } from "@/lib/ai-games";
import { aiError, aiWords } from "@/lib/ai-games-i18n";
import type { Locale } from "@/lib/i18n";
import { offlineForGame, offlineWords } from "@/lib/offline-ai";
import { AiGamePlayer } from "./ai-game-player";
import "@/app/styles/ai-games.css";

export function AiGameDetail({ locale, id }: { locale: Locale; id: string }) {
  const t = aiWords(locale); const [game, setGame] = useState<AiGame>(); const [error, setError] = useState("");
  const desktop = game && offlineForGame(game);
  const creatorUrl = safeCreatorUrl(game?.creatorUrl ?? null);
  useEffect(() => {
    // CSP belongs to a document. Even shell/locale links must leave this player
    // with a full navigation so the next page cannot inherit its frame origins.
    function navigate(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || anchor.hasAttribute("download") || anchor.target && anchor.target !== "_self") return;
      const next = new URL(anchor.href, window.location.href);
      if (next.origin !== window.location.origin || next.pathname === window.location.pathname && next.search === window.location.search) return;
      event.preventDefault(); event.stopImmediatePropagation(); window.location.assign(next.href);
    }
    window.addEventListener("click", navigate, true);
    return () => window.removeEventListener("click", navigate, true);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    api<AiGame>(`/ai-games/${id}`, { signal: controller.signal }).then(setGame).catch(e => { if (!controller.signal.aborted) setError(aiError(e, locale)); });
    return () => controller.abort();
  }, [locale, id]);
  return <div className="content-width ai-page">
    <a className="text-link" href={`/${locale}/ai-games`}><ArrowLeft size={16} />{t.back}</a>
    {error ? <div className="ai-empty" role="alert"><p>{error}</p><a className="button secondary" href="">{t.reload}</a></div>
      : !game ? <p className="ai-empty" role="status">{t.loading}</p> : <>
        <header className="ai-heading"><div><h1>{game.title}</h1><p>{t.creator}: {creatorUrl ? <a className="text-link" href={creatorUrl} target="_blank" rel="noopener noreferrer">{aiCreatorName(game.creator, t.unknownCreator)}</a> : aiCreatorName(game.creator, t.unknownCreator)}</p></div></header>
        {desktop && <a className="button secondary" href={`/${locale}/offline-games?game=${desktop.slug}`}>{offlineWords[locale].view}</a>}
        <AiGamePlayer game={game} locale={locale} />
        <section className="ai-description"><div>{game.description && <p>{game.description}</p>}<p className="ai-muted">{game.genres.join(", ")}{game.models.length > 0 && ` / ${game.models.join(", ")}`}</p></div></section>
      </>}
  </div>;
}
