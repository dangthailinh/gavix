import Link from "next/link";
import { ArrowRight, ChevronRight, Orbit } from "lucide-react";
import { filterDemoGames, type DemoGame } from "@/lib/demo-games";
import { demoWords } from "@/lib/demo-i18n";
import { catalogWords } from "@/lib/catalog-i18n";
import type { Locale } from "@/lib/i18n";
import { DemoGameImage } from "./demo-game-image";
import { GamePreviewCard } from "./game-preview";

function DiscoveryGame({ game, locale }: { game: DemoGame; locale: Locale }) {
  const t = demoWords(locale);
  return <GamePreviewCard game={game} locale={locale} className="discovery-game">
    <DemoGameImage src={game.thumbnail} alt="" sizes="72px" fallback={t.imageUnavailable} />
    <div><h3>{game.title}</h3><span>{game.genre}</span><small>{t.free}</small></div>
  </GamePreviewCard>;
}

export function DemoDiscovery({ locale }: { locale: Locale }) {
  const t = catalogWords(locale), base = `/${locale}/demo`;
  const newest = filterDemoGames({ sort: "newest" });
  const shelves = [
    { title: t.latest, href: `${base}?type=new#catalog`, games: newest.slice(0, 4) },
    { title: t.browser, href: `${base}?type=browser#catalog`, games: filterDemoGames({ type: "browser" }) },
    { title: t.adventure, href: `${base}?genre=adventure#catalog`, games: filterDemoGames({ category: "adventure" }).slice(0, 4) },
  ];
  return <div className="discovery">
    <section className="discovery-feature" aria-labelledby="discovery-title">
      <div className="discovery-promo">
        <span>{t.spotlight}</span><h2 id="discovery-title">{t.spotlightTitle}</h2>
        <Orbit className="discovery-orbit" size={160} strokeWidth={0.6} aria-hidden="true" />
        <p>{t.spotlightText}</p><Link className="button primary" href={`${base}#catalog`}>{t.spotlightAction}<ArrowRight size={16} /></Link>
      </div>
      <div className="discovery-feature-list"><p>{t.curated}</p><div>
        {newest.slice(0, 6).map((game) => <DiscoveryGame game={game} locale={locale} key={game.id} />)}
      </div></div>
    </section>
    <section className="discovery-shelves" aria-label={t.collections}>
      {shelves.map((shelf) => <div className="discovery-shelf" key={shelf.href}>
        <div className="discovery-shelf-heading"><h2><Link href={shelf.href}>{shelf.title}<ChevronRight size={19} /></Link></h2></div>
        {shelf.games.map((game) => <DiscoveryGame game={game} locale={locale} key={game.id} />)}
        <Link className="discovery-more" href={shelf.href}>{t.showAll}<ArrowRight size={14} /></Link>
      </div>)}
    </section>
  </div>;
}
