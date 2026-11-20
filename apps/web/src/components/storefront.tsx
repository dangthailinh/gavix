import { GamePreviewProvider } from "./game-preview";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, MonitorPlay } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { StoreFeatured } from "./store-featured";
import { GameCatalog } from "./game-catalog";
import { catalogHref, readCatalogQuery, type CatalogQuery } from "@/lib/catalog-query";
import { CatalogFilters } from "./catalog-filters";
import { CatalogControls } from "./catalog-controls";
import { GenreTiles } from "./genre-tiles";
import { Y8Collection } from "./y8-collection";
import "@/app/styles/storefront-refresh.css";

export function Storefront({ locale, query, demo }: {
  locale: Locale;
  query: Record<string, string | string[] | undefined>;
  demo?: { notice: ReactNode; featured: ReactNode; collection: ReactNode; creators: ReactNode; catalog: ReactNode };
}) {
  const t = words(locale);
  const base = `/${locale}${demo ? "/demo" : ""}`;
  const filters = readCatalogQuery(query, Boolean(demo));
  const { genre, q: search, type } = filters;
  function filterLink(key: "type" | "genre", value: CatalogQuery[typeof key]) {
    return catalogHref(base, filters, { [key]: value, ...(key === "type" && value === "new" ? { sort: "newest" as const } : {}) });
  }

  return (
    <GamePreviewProvider locale={locale}><div className="store-layout store-refresh">
      <div className="store-main">
        {demo?.notice}
        <div className="section-heading store-title">
          <h1>{t.featured}</h1>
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
            {!demo && <Link href={`/${locale}/offline-games`}>{locale === "vi" ? "Tải về máy" : "Download for PC"}</Link>}
          </nav>
          {demo?.catalog ?? <GameCatalog key={`${search}:${genre}:${type}:${filters.sort}`} locale={locale} search={search} category={genre} type={type} sort={filters.sort} />}
          </div>
          </div>
        </section>

        <section className="creator-banner">
          <MonitorPlay size={28} strokeWidth={1.5} aria-hidden="true" />
          <div><h2>{t.creatorTitle}</h2><p>{t.creatorText}</p></div>
          <Link className="button secondary" href={`/${locale}/studio`}>{t.openStudio}<ArrowRight size={16} /></Link>
        </section>
      </div>
    </div></GamePreviewProvider>
  );
}
