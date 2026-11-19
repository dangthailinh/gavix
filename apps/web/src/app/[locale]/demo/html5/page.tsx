import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";
import { DemoGameImage } from "@/components/demo-game-image";
import { isLocale } from "@/lib/i18n";
import { y8Games, y8Source } from "@/lib/y8-demo";
import { y8Words } from "@/lib/y8-i18n";
import { filterY8Games, readY8Query, y8Categories, y8Category, y8CatalogHref } from "@/lib/y8-catalog";
import "@/app/styles/y8-demo.css";

export default async function Html5Demos({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = y8Words(locale);
  const query = readY8Query(await searchParams);
  const games = filterY8Games(query);
  const size = 12;
  const pages = Math.max(1, Math.ceil(games.length / size));
  const page = Math.min(query.page, pages);
  const visible = games.slice((page - 1) * size, page * size);
  const base = `/${locale}/demo/html5`;
  return <div className="content-width y8-page">
    <Link className="text-link" href={`/${locale}`}><ArrowLeft size={16} />{t.home}</Link>
    <header className="y8-heading"><span className="demo-badge">{t.badge}</span><h1>{t.instant}</h1><p>{t.intro}</p><small>{t.guest}</small></header>
    <form className="y8-filters" action={base} method="get" role="search">
      <label>{t.search}<input type="search" name="q" defaultValue={query.q} maxLength={100} /></label>
      <label>{t.technology}<select name="technology" defaultValue={query.technology}><option value="">{t.all}</option><option value="html5">HTML5</option><option value="unity_webgl">WebGL</option></select></label>
      <label>{t.sort}<select name="sort" defaultValue={query.sort}><option value="">{t.recommended}</option><option value="az">A → Z</option><option value="za">Z → A</option></select></label>
      {query.category && <input type="hidden" name="category" value={query.category} />}
      <button className="button secondary" type="submit">{t.filter}</button>
      {(query.q || query.category || query.technology || query.sort) && <a className="text-link" href={base}>{t.reset}</a>}
    </form>
    <nav className="y8-categories" aria-label={t.filter}>
      <a aria-current={!query.category ? "page" : undefined} href={y8CatalogHref(base, { ...query, page: 1, category: "" })}>{t.all}<span>{y8Games.length}</span></a>
      {y8Categories.map((category) => <a key={category} aria-current={query.category === category ? "page" : undefined}
        href={y8CatalogHref(base, { ...query, page: 1, category })}>{t.categories[category]}<span>{y8Games.filter((game) => y8Category[game.id] === category).length}</span></a>)}
    </nav>
    <p className="y8-result-count">{games.length} / {y8Games.length} {t.count}</p>
    {/* Full navigation applies the detail page's narrowly scoped frame CSP. */}
    <div className="y8-catalog">{visible.map((game, index) => <a className="y8-card" key={game.id} href={`${base}/${game.id}`}>
      <DemoGameImage src={game.thumbnail} alt="" sizes="(max-width: 640px) 90vw, 360px" eager={index < 3} fallback={t.imageUnavailable} />
      <div><span className="demo-badge">{t.categories[y8Category[game.id]]} · {game.technology === "html5" ? "HTML5" : "WebGL"}</span>
        <h2>{game.title}</h2><p>{t.descriptions[game.id]}</p><span className="text-link"><Play size={16} />{t.play}</span></div>
    </a>)}</div>
    {pages > 1 && <nav className="y8-pagination" aria-label={t.page}>
      {page > 1 && <a className="button secondary" rel="prev" href={y8CatalogHref(base, { ...query, page: page - 1 })}>{t.previous}</a>}
      <span>{t.page} {page} / {pages}</span>
      {page < pages && <a className="button secondary" rel="next" href={y8CatalogHref(base, { ...query, page: page + 1 })}>{t.next}</a>}
    </nav>}
    {!games.length && <div className="y8-empty"><h2>{t.empty}</h2><p>{t.emptyHelp}</p><a className="button secondary" href={base}>{t.reset}</a></div>}
    <aside className="y8-disclosure"><p>{t.privacy}</p><p>{t.rights}</p>
      <a className="text-link" href={y8Source.url} target="_blank" rel="noopener noreferrer">{t.source}<ArrowUpRight size={15} /></a>
      <small>{t.date} {new Date(y8Source.fetchedAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC" })}</small>
    </aside>
  </div>;
}
