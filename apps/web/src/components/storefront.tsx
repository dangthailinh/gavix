import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Box, Code2, Compass, Gamepad2, Library, MonitorPlay, Puzzle, Swords } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { StoreFeatured } from "./store-featured";
import { GameCatalog } from "./game-catalog";
import { demoWords } from "@/lib/demo-i18n";

const genres = [
  { id: "action", icon: Swords },
  { id: "adventure", icon: Compass },
  { id: "puzzle", icon: Puzzle },
  { id: "casual", icon: Gamepad2 },
  { id: "simulation", icon: Box },
] as const;

export function Storefront({ locale, query, demo }: {
  locale: Locale;
  query: Record<string, string | string[] | undefined>;
  demo?: { notice: ReactNode; featured: ReactNode; collection: ReactNode; catalog: ReactNode };
}) {
  const t = words(locale);
  const base = `/${locale}${demo ? "/demo" : ""}`;
  const genre = genres.find((item) => item.id === query.genre)?.id;
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const type = query.type === "browser" || query.type === "ai" || query.type === "new" ? query.type : "";
  const filtered = Boolean(genre || search || type);
  function filterLink(key: string, value: string) {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (genre) params.set("genre", genre);
    if (type) params.set("type", type);
    params.set(key, value);
    return `${base}?${params}#catalog`;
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
          <Link aria-current={!filtered ? "page" : undefined} href={base}>{t.all}</Link>
          {(["new", "browser", "ai"] as const).map((item) => (
            <Link key={item} aria-current={type === item ? "page" : undefined}
              href={filterLink("type", item)}>{t[item]}</Link>
          ))}
        </div>
        <div className="sidebar-group">
          <h2>{t.categories}</h2>
          {genres.map((item) => (
            <Link key={item.id} aria-current={genre === item.id ? "page" : undefined}
              href={filterLink("genre", item.id)}>{t[item.id]}</Link>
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

        <section className="genre-section" aria-labelledby="genre-title">
          <div className="section-heading">
            <h2 id="genre-title">{t.browseCategory}</h2>
            <Link href={`${base}#catalog`}>{t.viewAll}<ArrowRight size={14} /></Link>
          </div>
          <div className="genre-grid">
            {genres.map((item) => (
              <Link className="genre-card" aria-current={genre === item.id ? "page" : undefined}
                href={filterLink("genre", item.id)} key={item.id}>
                <item.icon size={23} strokeWidth={1.5} aria-hidden="true" />
                <span>{t[item.id]}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="catalog-section" id="catalog" aria-label={t.discover}>
          <nav className="catalog-tabs" aria-label={t.discover}>
            {(["new", "browser", "ai"] as const).map((tab, index) => (
              <Link aria-current={type === tab || (!type && index === 0) ? "page" : undefined}
                href={filterLink("type", tab)} key={tab}>{t[tab]}</Link>
            ))}
          </nav>
          {filtered && (
            <div className="filter-row">
              <span>{[search && `“${search}”`, genre && t[genre], type && t[type]].filter(Boolean).join(" · ")}</span>
              <Link href={`${base}#catalog`}>{t.clear} ×</Link>
            </div>
          )}
          {demo?.catalog ?? <GameCatalog key={`${search}:${genre}:${type}`} locale={locale} search={search} category={genre} type={type} />}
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
