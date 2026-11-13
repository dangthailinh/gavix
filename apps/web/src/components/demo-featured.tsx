"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Monitor, Globe2 } from "lucide-react";
import type { DemoGame } from "@/lib/demo-games";
import { demoWords } from "@/lib/demo-i18n";
import type { Locale } from "@/lib/i18n";
import { DemoGameImage } from "./demo-game-image";
import { GamePreviewCard } from "./game-preview";

export function DemoFeatured({ games, locale }: { games: readonly DemoGame[]; locale: Locale }) {
  const [index, setIndex] = useState(0);
  const t = demoWords(locale);
  const game = games[index];
  if (!game) return null;
  const href = `/${locale}/demo/${game.id}`;
  function move(delta: number) { setIndex((current) => (current + delta + games.length) % games.length); }
  return <section className="demo-carousel" aria-label={t.slide} aria-roledescription="carousel">
    <div className="store-featured demo-featured">
      <GamePreviewCard key={game.id} game={game} locale={locale} className="demo-feature-cover" label={`${t.details}: ${game.title}`}>
        <DemoGameImage key={game.id} src={game.screenshots[0] ?? game.thumbnail} alt={game.title}
          sizes="(max-width: 620px) 100vw, (max-width: 900px) 60vw, 660px" eager fallback={t.imageUnavailable} />
        <div className="demo-cover-caption"><span>{game.genre}</span><strong>{game.title}</strong></div>
      </GamePreviewCard>
      <div className="featured-details demo-feature-details" aria-live="polite" aria-atomic="true">
        <span className="demo-badge">{t.label} · FreeToGame</span>
        <h2><Link href={href}>{game.title}</Link></h2>
        <div className="demo-screenshot-grid" aria-hidden="true">{game.screenshots.slice(0, 4).map((src) =>
          <DemoGameImage key={src} src={src} alt="" sizes="140px" fallback={t.imageUnavailable} />)}</div>
        <p className="demo-description" lang="en">{game.description}</p>
        <div className="feature-tags"><span>{game.genre}</span><span>{game.developer}</span></div>
        <div className="demo-feature-bottom"><span>{game.platform === "browser" ? <Globe2 size={16} /> : <Monitor size={16} />} {game.platform === "browser" ? t.browser : t.windows}</span><b>{t.free}</b></div>
        <Link className="button secondary demo-detail-link" href={href}>{t.details}<ArrowRight size={15} /></Link>
      </div>
    </div>
    <div className="demo-carousel-controls">
      <button className="icon-button" onClick={() => move(-1)} aria-label={t.previous}><ChevronLeft size={22} /></button>
      <div className="demo-dots">{games.map((item, position) => <button key={item.id}
        aria-label={`${t.slide}: ${item.title}`} aria-pressed={position === index} onClick={() => setIndex(position)}><span /></button>)}</div>
      <span className="demo-slide-count">{index + 1} / {games.length}</span>
      <button className="icon-button" onClick={() => move(1)} aria-label={t.next}><ChevronRight size={22} /></button>
    </div>
  </section>;
}
