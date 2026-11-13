import Link from "next/link";
import { ArrowUpRight, Gamepad2, Globe2, Monitor } from "lucide-react";
import { demoGames, demoSource, filterDemoGames } from "@/lib/demo-games";
import { demoWords } from "@/lib/demo-i18n";
import type { Locale } from "@/lib/i18n";
import { DemoGameImage } from "./demo-game-image";

export function DemoNotice({ locale }: { locale: Locale }) {
  const t = demoWords(locale);
  return <aside className="demo-notice"><div><span className="demo-badge">{t.label}</span><p>{t.notice}</p></div>
    <Link href={`/${locale}`}>{t.exit}<ArrowUpRight size={14} /></Link>
  </aside>;
}

export function DemoCatalog({ locale, search, category, type }: {
  locale: Locale; search: string; category?: string; type: string;
}) {
  const t = demoWords(locale);
  const games = filterDemoGames({ search, category, type: type || "new" });
  return <>
    <div className="demo-results" role="status">{games.length} {t.count}</div>
    {!games.length ? <div className="catalog-empty"><Gamepad2 size={32} /><div><h2>{t.empty}</h2>
      {type === "ai" && <p>{t.noAi}</p>}<Link className="text-link" href={`/${locale}/demo#catalog`}>{t.clear}</Link></div></div>
      : <div className="demo-game-list">{games.map((game) => <Link href={`/${locale}/demo/${game.id}`} className="demo-game-row" key={game.id}>
        <DemoGameImage src={game.thumbnail} alt="" sizes="(max-width: 620px) 112px, 180px" fallback={t.imageUnavailable} />
        <div className="demo-game-info"><h2>{game.title}</h2><p>{game.genre} · {game.developer}</p>
          <span>{game.platform === "browser" ? <Globe2 size={14} /> : <Monitor size={14} />} {game.platform === "browser" ? t.browser : t.windows}</span></div>
        <div className="demo-game-price"><strong>{t.free}</strong><small>{t.label}</small></div>
      </Link>)}</div>}
    <p className="demo-attribution">{t.source} <a href={demoSource.url} target="_blank" rel="noopener noreferrer">FreeToGame</a>.
      {" "}{t.snapshot} {new Date(demoSource.fetchedAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC" })}. {t.rights}</p>
  </>;
}

export function DemoCollection({ locale }: { locale: Locale }) {
  const t = demoWords(locale);
  return <section className="demo-collection" aria-labelledby="demo-collection-title">
    <div className="section-heading"><h2 id="demo-collection-title">{t.collection}</h2><span>{t.collectionNote}</span></div>
    <div className="demo-card-grid">{demoGames.slice(4, 8).map((game) => <Link className="demo-game-card" href={`/${locale}/demo/${game.id}`} key={game.id}>
      <DemoGameImage src={game.thumbnail} alt="" sizes="(max-width: 620px) 45vw, 240px" fallback={t.imageUnavailable} />
      <div><h3>{game.title}</h3><span>{game.genre}</span><b>{t.free}</b></div>
    </Link>)}</div>
  </section>;
}
