import Link from "next/link";
import { ArrowRight, Box, Code2, Compass, Gamepad2, Library, MonitorPlay, Puzzle, Swords } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { StoreFeatured } from "./store-featured";

const genres = [
  { id: "action", icon: Swords },
  { id: "adventure", icon: Compass },
  { id: "puzzle", icon: Puzzle },
  { id: "casual", icon: Gamepad2 },
  { id: "simulation", icon: Box },
] as const;

export function Storefront({ locale, query }: {
  locale: Locale;
  query: Record<string, string | string[] | undefined>;
}) {
  const t = words(locale);
  const genre = genres.find((item) => item.id === query.genre)?.id;
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const type = query.type === "browser" || query.type === "ai" || query.type === "new" ? query.type : "";
  const filtered = Boolean(genre || search || type);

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
          <Link aria-current={!filtered ? "page" : undefined} href={`/${locale}`}>{t.all}</Link>
          {(["new", "browser", "ai"] as const).map((item) => (
            <Link key={item} aria-current={type === item ? "page" : undefined}
              href={`/${locale}?type=${item}#catalog`}>{t[item]}</Link>
          ))}
        </div>
        <div className="sidebar-group">
          <h2>{t.categories}</h2>
          {genres.map((item) => (
            <Link key={item.id} aria-current={genre === item.id ? "page" : undefined}
              href={`/${locale}?genre=${item.id}#catalog`}>{t[item.id]}</Link>
          ))}
        </div>
        <div className="sidebar-note">
          <p>{t.earlyText}</p>
          <Link className="text-link" href={`/${locale}/about`}>{t.about}<ArrowRight size={14} /></Link>
        </div>
      </aside>

      <div className="store-main">
        <div className="section-heading store-title">
          <h1>{t.featured}</h1>
          <span className="phase-label">{t.beta}</span>
        </div>
        <StoreFeatured locale={locale} />

        <section className="genre-section" aria-labelledby="genre-title">
          <div className="section-heading">
            <h2 id="genre-title">{t.browseCategory}</h2>
            <Link href={`/${locale}#catalog`}>{t.viewAll}<ArrowRight size={14} /></Link>
          </div>
          <div className="genre-grid">
            {genres.map((item) => (
              <Link className="genre-card" aria-current={genre === item.id ? "page" : undefined}
                href={`/${locale}?genre=${item.id}#catalog`} key={item.id}>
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
                href={`/${locale}?type=${tab}#catalog`} key={tab}>{t[tab]}</Link>
            ))}
            <span>0 {t.results}</span>
          </nav>
          {filtered && (
            <div className="filter-row">
              <span>{[search && `“${search}”`, genre && t[genre], type && t[type]].filter(Boolean).join(" · ")}</span>
              <Link href={`/${locale}#catalog`}>{t.clear} ×</Link>
            </div>
          )}
          <div className="catalog-empty">
            <Gamepad2 size={32} strokeWidth={1.4} aria-hidden="true" />
            <div>
              <h2>{filtered ? t.noResults : t.noGames}</h2>
              <p>{filtered ? t.noResultsText : t.noGamesText}</p>
              <Link className="text-link" href={filtered ? `/${locale}#catalog` : `/${locale}/studio`}>
                {filtered ? t.clear : t.openStudio}<ArrowRight size={15} />
              </Link>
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
