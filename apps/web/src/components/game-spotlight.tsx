"use client";

import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { aiWords } from "@/lib/ai-games-i18n";
import { AiGameImage } from "./ai-games/ai-game-image";
import { DemoGameImage } from "./demo-game-image";
import { DiscoverySpotlight, type FeatureItem } from "./discovery-spotlight";
import "@/app/styles/discovery-display.css";

export type SpotlightGame = FeatureItem & {
  thumbnailUrl: string | null; href: string; action: string; publisherCover?: string;
};

export function GameSpotlight({ games, locale }: { games: SpotlightGame[]; locale: Locale }) {
  const fallback = aiWords(locale).imageUnavailable;
  return <DiscoverySpotlight items={games} locale={locale}
    image={(item, large) => {
      const sizes = large ? "(max-width: 720px) 96vw, (max-width: 1400px) 74vw, 1040px" : "68px";
      return item.publisherCover
        ? <DemoGameImage src={item.publisherCover} alt="" fallback={fallback} eager={large} sizes={sizes}/>
        : <AiGameImage src={item.thumbnailUrl} fallback={fallback} eager={large} sizes={sizes}/>;
    }}
    action={item => <a className="gx-play" href={item.href}>{item.action}<ArrowUpRight size={17}/></a>}
  />;
}
