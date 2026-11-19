"use client";

import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { aiWords } from "@/lib/ai-games-i18n";
import { storeWords } from "@/lib/store-i18n";
import { AiGameImage } from "./ai-games/ai-game-image";
import "@/app/styles/storefront-refresh.css";

export type SpotlightGame = {
  id: string;
  title: string;
  description: string;
  creator: string;
  thumbnailUrl: string | null;
  href: string;
  action: string;
  category?: string;
};

/** Manual selection keeps the artwork still while someone reads or uses a keyboard. */
export function GameSpotlight({ games, locale }: { games: SpotlightGame[]; locale: Locale }) {
  const [selected, setSelected] = useState<string>();
  const panelId = useId();
  const t = storeWords(locale);
  const fallback = aiWords(locale).imageUnavailable;
  const game = games.find(item => item.id === selected) ?? games[0];
  if (!game) return null;

  return <section className="game-spotlight" aria-label={t.spotlight}>
    <div className="spotlight-stage" id={panelId}>
      <AiGameImage key={game.id} src={game.thumbnailUrl} fallback={fallback} eager
        sizes="(max-width: 760px) 100vw, (max-width: 1280px) 72vw, 970px" />
      <div className="spotlight-copy">
        <span className="spotlight-eyebrow">{game.category || t.browser}</span>
        <h2>{game.title}</h2>
        {(game.description || game.creator) && <p>{game.description || `${t.by} ${game.creator}`}</p>}
        <a className="button primary" href={game.href}>{game.action}<ArrowUpRight size={18} /></a>
      </div>
    </div>
    <div className="spotlight-choices" role="group" aria-label={t.selection}>
      {games.map(item => <button type="button" key={item.id}
        aria-pressed={item.id === game.id} aria-controls={panelId}
        onClick={() => setSelected(item.id)}>
        <AiGameImage src={item.thumbnailUrl} fallback={fallback} sizes="80px" />
        <span><strong>{item.title}</strong><small>{item.category || t.browser}</small></span>
      </button>)}
    </div>
  </section>;
}
