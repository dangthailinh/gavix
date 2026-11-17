"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Download } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { DiscoveryGame, DiscoveryPage } from "@/lib/discovery";
import { AiGameImage } from "./ai-games/ai-game-image";
import { aiWords } from "@/lib/ai-games-i18n";
import { aiCreatorName } from "@/lib/ai-games";
import "@/app/styles/ai-games.css";

/** Platform introduction remains accurate before and after the first reviewed release. */
export function StoreFeatured({ locale }: { locale: Locale }) {
  const t = words(locale);
  const a = aiWords(locale);
  const [game, setGame] = useState<DiscoveryGame>();
  useEffect(() => {
    const controller = new AbortController();
    api<DiscoveryPage>("/discovery/games?type=ai", { signal: controller.signal })
      .then(data => setGame(data.items.find(item => item.kind === "AI"))).catch(() => {});
    return () => controller.abort();
  }, []);
  if (game) return <section className="store-featured" aria-labelledby="featured-title">
    <a className="featured-cover discovery-featured-cover" href={`/${locale}/ai-games/${game.gameId}`} aria-label={game.title}>
      <AiGameImage src={game.thumbnailUrl} fallback={a.imageUnavailable} eager />
    </a>
    <div className="featured-details">
      <h2 id="featured-title">{game.title}</h2><p>{a.creator}: {aiCreatorName(game.creator, a.unknownCreator)}</p>
      {game.description && <p>{game.description}</p>}
      <div className="feature-tags">{game.genres.map(genre => <span key={genre}>{genre}</span>)}{game.models.map(model => <span key={model}>{model}</span>)}</div>
      <div className="featured-actions"><a className="button primary" href={`/${locale}/ai-games/${game.gameId}`}>{game.playInPage ? a.play : a.viewDetails}<ArrowRight size={16} /></a>
        <a className="text-link" href={`/${locale}?type=ai#catalog`}>{a.back}</a></div>
    </div>
  </section>;
  return (
    <section className="store-featured" aria-labelledby="featured-title">
      <div className="featured-cover">
        <span className="cover-label">{t.communityGames}</span>
        <div className="cover-identity">
          <div className="brand feature-brand" role="img" aria-label="GAVIX">
            <span className="brand-art" aria-hidden="true" />
          </div>
          <p>{t.storeTagline}</p>
        </div>
        <div className="cover-caption"><Download size={18} />{t.featuredPlaceholder}</div>
      </div>
      <div className="featured-details">
        <span className="featured-status">{t.waiting}</span>
        <h2 id="featured-title">{t.slot}</h2>
        <p>{t.slotText}</p>
        <div className="feature-tags"><span>Windows / macOS / Linux</span><span>Indie</span><span>{t.aiTag}</span></div>
        <div className="featured-actions">
          <Link className="button primary" href={`/${locale}/studio`}>{t.prepareGame}<ArrowRight size={16} /></Link>
          <Link className="text-link" href={`/${locale}/about`}>{t.learn}<ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}
