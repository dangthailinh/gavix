"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { DiscoveryPage } from "@/lib/discovery";
import { aiWords } from "@/lib/ai-games-i18n";
import { aiCreatorName } from "@/lib/ai-games";
import { storeWords } from "@/lib/store-i18n";
import { GameSpotlight } from "./game-spotlight";

export function StoreFeatured({ locale }: { locale: Locale }) {
  const t = storeWords(locale);
  const a = aiWords(locale);
  const [data, setData] = useState<DiscoveryPage>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    api<DiscoveryPage>("/discovery/games?type=ai", { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setData(result); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);
  if (failed) return <div className="spotlight-placeholder" role="alert">
    <p>{t.unavailable}</p><button className="button secondary" onClick={() => { setFailed(false); setAttempt(value => value + 1); }}>{a.retry}</button>
  </div>;
  if (!data) return <div className="spotlight-placeholder" role="status" aria-busy="true"><p>{t.loading}</p></div>;
  const games = data.items.filter(item => item.kind === "AI").slice(0, 4);
  if (!games.length) return <div className="spotlight-placeholder"><p>{a.empty}</p><a className="button secondary" href={`/${locale}/demo/html5`}>{t.browse}</a></div>;
  return <GameSpotlight locale={locale} games={games.map(game => ({
    id: game.gameId, title: game.title, description: game.description, creator: aiCreatorName(game.creator, a.unknownCreator),
    thumbnailUrl: game.thumbnailUrl, href: `/${locale}/ai-games/${game.gameId}`,
    action: game.playInPage ? a.play : a.viewDetails, category: game.genres[0],
  }))} />;
}
