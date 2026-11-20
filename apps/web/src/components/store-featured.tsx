"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { DiscoveryPage } from "@/lib/discovery";
import { aiWords } from "@/lib/ai-games-i18n";
import { aiCreatorName } from "@/lib/ai-games";
import { storeWords } from "@/lib/store-i18n";
import { spotlightIds } from "@/lib/store-selection";
import { y8Game, y8Cover } from "@/lib/y8-demo";
import { y8Category } from "@/lib/y8-catalog";
import { y8Words } from "@/lib/y8-i18n";
import { GameSpotlight, type SpotlightGame } from "./game-spotlight";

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
  const publisher = y8Words(locale);
  const pinned: SpotlightGame[] = spotlightIds.flatMap(id => {
    const game = y8Game(id);
    return game ? [{ id, title: game.title, description: publisher.descriptions[id], creator: "Y8",
      thumbnailUrl: null, publisherCover: y8Cover(id), href: `/${locale}/demo/html5/${id}`,
      action: publisher.play, category: publisher.categories[y8Category[id]] }] : [];
  });
  const community = (data?.items ?? []).filter(item => item.kind === "AI").slice(0, 2).map(game => ({
    id: game.gameId, title: game.title, description: game.description, creator: aiCreatorName(game.creator, ""),
    thumbnailUrl: game.thumbnailUrl, href: `/${locale}/ai-games/${game.gameId}`,
    action: game.playInPage ? a.play : a.viewDetails, category: game.genres[0],
  }));
  return <>
    <GameSpotlight locale={locale} games={[...pinned, ...community]} />
    {failed && <p className="gx-source-status" role="status">{a.title} · {t.unavailable} <button onClick={() => {
      setFailed(false); setAttempt(value => value + 1);
    }}>{a.retry}</button></p>}
  </>;
}
