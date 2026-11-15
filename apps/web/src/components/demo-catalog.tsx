import Link from "next/link";
import { ArrowUpRight, Gamepad2, Globe2, Monitor } from "lucide-react";
import { demoSource, filterDemoGames } from "@/lib/demo-games";
import type { CatalogQuery } from "@/lib/catalog-query";
import { demoWords } from "@/lib/demo-i18n";
import type { Locale } from "@/lib/i18n";
import { DemoGameImage } from "./demo-game-image";
import { GamePreviewCard } from "./game-preview";
import { y8Words } from "@/lib/y8-i18n";

export function DemoNotice({ locale }: { locale: Locale }) {
  const t = demoWords(locale);
  return <><Link className="demo-entry" href={`/${locale}/demo/html5`}><Gamepad2 size={18} />{y8Words(locale).open}<ArrowUpRight size={14} /></Link>
  <aside className="demo-notice"><div><span className="demo-badge">{t.label}</span><p>{t.notice}</p></div>
    <Link href={`/${locale}`}>{t.exit}<ArrowUpRight size={14} /></Link>
  </aside></>;
}

export function DemoCatalog({ locale, query }: { locale: Locale; query: CatalogQuery }) {
  const t = demoWords(locale);
  const games = filterDemoGames({ search: query.q, category: query.genre, type: query.type, sort: query.sort });
  return <>
    <div className="demo-results" role="status">{games.length} {t.count}</div>
    {!games.length ? <div className="catalog-empty"><Gamepad2 size={32} /><div><h2>{t.empty}</h2>
      {query.type === "ai" && <p>{t.noAi}</p>}<Link className="text-link" href={`/${locale}/demo#catalog`}>{t.clear}</Link></div></div>
      : <div className="demo-game-list">{games.map((game) => <GamePreviewCard game={game} locale={locale} className="demo-game-row" key={game.id}>
        <DemoGameImage src={game.thumbnail} alt="" sizes={query.view === "grid" ? "(max-width: 620px) 45vw, 280px" : "112px"} fallback={t.imageUnavailable} />
        <div className="demo-game-info"><h3>{game.title}</h3><p>{game.genre} · {game.developer}</p>
          <span>{game.platform === "browser" ? <Globe2 size={14} /> : <Monitor size={14} />} {game.platform === "browser" ? t.browser : t.windows}</span></div>
        <div className="demo-game-price"><strong>{t.free}</strong><small>{t.label}</small></div>
      </GamePreviewCard>)}</div>}
    <p className="demo-attribution">{t.source} <a href={demoSource.url} target="_blank" rel="noopener noreferrer">FreeToGame</a>.
      {" "}{t.snapshot} {new Date(demoSource.fetchedAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC" })}. {t.rights}</p>
  </>;
}
