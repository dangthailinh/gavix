import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Code2, Library, MonitorPlay } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { StoreFeatured } from "./store-featured";
import { GameCatalog } from "./game-catalog";
import { demoWords } from "@/lib/demo-i18n";
import { catalogCategories, catalogHref, readCatalogQuery, type CatalogQuery } from "@/lib/catalog-query";
import { CatalogFilters } from "./catalog-filters";
import { CatalogControls } from "./catalog-controls";
import { GenreTiles } from "./genre-tiles";
import { Y8Collection } from "./y8-collection";
import { y8Words } from "@/lib/y8-i18n";

export function Storefront({ locale, query, demo }: {
  locale: Locale;
  query: Record<string, string | string[] | undefined>;
  demo?: { notice: ReactNode; featured: ReactNode; collection: ReactNode; creators: ReactNode; catalog: ReactNode };
}) {
  const t = words(locale);
  const base = `/${locale}${demo ? "/demo" : ""}`;
  const filters = readCatalogQuery(query, Boolean(demo));
  const { genre, q: search, type } = filters;
  const filtered = Boolean(genre || search || type);
  function filterLink(key: "type" | "genre", value: CatalogQuery[typeof key]) {
    return catalogHref(base, filters, { [key]: value, ...(key === "type" && value === "new" ? { sort: "newest" as const } : {}) });
  }

  return (
    <div className="store-layout">
      <aside className="store-sidebar" aria-label={t.discover}>
        <div className="sidebar-group">
          <h2>{t.yourSpace}</h2>
          <Link href={`/${locale}/library`}><Library size={16} />{t.library}</Link>
          <Link href={`/${locale}/studio`}><Code2 size={16} />{t.studio}</Link>
        </div>
        <div className="sidebar-group">
          <h2>{t.discover}</h2>
          <a href={`/${locale}/demo/html5`}><MonitorPlay size={16} />{y8Words(locale).title}</a>
          <Link aria-current={!filtered ? "page" : undefined} href={base}>{t.all}</Link>
          {(["new", "browser", "ai"] as const).map((item) => (
            <Link key={item} aria-current={type === item ? "page" : undefined}
              href={filterLink("type", item)}>{t[item]}</Link>
          ))}
        </div>
        <div className="sidebar-group">
          <h2>{t.categories}</h2>
          {catalogCategories.map((item) => (
            <Link key={item} aria-current={genre === item ? "page" : undefined}
              href={filterLink("genre", item)}>{t[item]}</Link>
          ))}
        </div>
        <div className="sidebar-note">
          <p>{t.earlyText}</p>
          <Link className="text-link" href={`/${locale}/about`}>{t.about}<ArrowRight size={14} /></Link>
        </div>
      </aside>

      <div className="store-main">
        {demo?.notice ?? <Link className="demo-entry" href={`/${locale}/demo`}>{demoWords(locale).open}<ArrowRight size={14} /></Link>}
        <div className="section-heading store-title">
          <h1>{t.featured}</h1>
          <span className="phase-label">{t.beta}</span>
        </div>
        {demo?.featured ?? <StoreFeatured locale={locale} />}
        {demo?.collection}
        <Y8Collection locale={locale} />

        <GenreTiles locale={locale} base={base} query={filters} demo={Boolean(demo)} />
        {demo?.creators}

        <section className="catalog-section" id="catalog" aria-label={t.discover}>
          <CatalogControls locale={locale} base={base} query={filters} />
          <div className="catalog-layout">
          <CatalogFilters locale={locale} base={base} query={filters} demo={Boolean(demo)} />
          <div className={`catalog-results is-${filters.view}`}>
          <nav className="catalog-tabs" aria-label={t.discover}>
            {(["new", "browser", "ai"] as const).map((tab, index) => (
              <Link aria-current={type === tab || (!type && index === 0 && filters.sort === "newest") ? "page" : undefined}
                href={filterLink("type", tab)} key={tab}>{t[tab]}</Link>
            ))}
          </nav>
          {demo?.catalog ?? <GameCatalog key={`${search}:${genre}:${type}`} locale={locale} search={search} category={genre} type={type} />}
          </div>
          </div>
        </section>

        <section className="creator-banner">
          <MonitorPlay size={28} strokeWidth={1.5} aria-hidden="true" />
          <div><h2>{t.creatorTitle}</h2><p>{t.creatorText}</p></div>
          <Link className="button secondary" href={`/${locale}/studio`}>{t.openStudio}<ArrowRight size={16} /></Link>
        </section>
      </div>
    </div>
  );
}
