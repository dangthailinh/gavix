import Link from "next/link";
import {
  ArrowRight,
  Box,
  Code2,
  Compass,
  Gamepad2,
  Grid2X2,
  Layers3,
  Library,
  MonitorPlay,
  Puzzle,
  Rocket,
  Sparkles,
  Swords,
  WandSparkles,
} from "lucide-react";
import { type Locale, words } from "@/lib/i18n";

const genres = [
  { id: "action", icon: Swords },
  { id: "adventure", icon: Compass },
  { id: "puzzle", icon: Puzzle },
  { id: "casual", icon: Gamepad2 },
  { id: "simulation", icon: Box },
] as const;
export function Storefront({
  locale,
  query,
}: {
  locale: Locale;
  query: Record<string, string | string[] | undefined>;
}) {
  const t = words(locale);
  const genre =
    typeof query.genre === "string" && genres.some((g) => g.id === query.genre)
      ? query.genre
      : "";
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const type = ["browser", "ai", "new"].includes(String(query.type))
    ? String(query.type)
    : "";
  const filtered = Boolean(genre || search || type);
  return (
    <div className="store-layout">
      <aside className="store-sidebar">
        <div className="sidebar-group">
          <p>{t.yourSpace}</p>
          <Link href={`/${locale}/library`}>
            <Library size={17} />
            {t.library}
          </Link>
          <Link href={`/${locale}/studio`}>
            <Code2 size={17} />
            {t.studio}
            <span className="tiny-badge">NEW</span>
          </Link>
        </div>
        <div className="sidebar-group">
          <p>{t.discover}</p>
          <Link className={!filtered ? "selected" : ""} href={`/${locale}`}>
            <Grid2X2 size={16} />
            {t.all}
          </Link>
          <Link href={`/${locale}?type=new#catalog`}>
            <Sparkles size={16} />
            {t.new}
          </Link>
          <Link href={`/${locale}?type=browser#catalog`}>
            <MonitorPlay size={16} />
            {t.browser}
          </Link>
          <Link href={`/${locale}?type=ai#catalog`}>
            <WandSparkles size={16} />
            {t.ai}
          </Link>
        </div>
        <div className="sidebar-group">
          <p>{t.categories.toUpperCase()}</p>
          {genres.map((g) => (
            <Link
              className={genre === g.id ? "selected" : ""}
              href={`/${locale}?genre=${g.id}#catalog`}
              key={g.id}
            >
              {t[g.id]}
            </Link>
          ))}
        </div>
        <div className="sidebar-note">
          <Rocket size={25} />
          <strong>{t.early}</strong>
          <p>{t.earlyText}</p>
          <Link href={`/${locale}/about`}>
            {t.learn}
            <ArrowRight size={14} />
          </Link>
        </div>
      </aside>
      <div className="store-main">
        <div className="section-heading">
          <h1>{t.featured}</h1>
          <span className="phase-label">
            <i />
            {t.phase}
          </span>
        </div>
        <section className="spotlight">
          <div className="spotlight-main">
            <div className="grid-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="controller-art">
                <Gamepad2 strokeWidth={1} />
              </div>
              <span className="spark spark-one">+</span>
              <span className="spark spark-two">+</span>
              <span className="art-code">G / 001</span>
            </div>
            <div className="spotlight-copy">
              <span className="eyebrow">PLAY. CREATE. CONNECT.</span>
              <h2>{t.heroTitle}</h2>
              <p>{t.heroText}</p>
              <Link className="button primary" href={`/${locale}/studio`}>
                {t.creatorCta}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <div className="spotlight-side">
            <span className="eyebrow">GAVIX ORIGINAL</span>
            <div className="empty-capsule" aria-hidden="true">
              <Gamepad2 size={42} strokeWidth={1.2} />
              <span>YOUR NEXT WORLD</span>
            </div>
            <span className="mini-label">{t.waiting}</span>
            <h3>{t.slot}</h3>
            <p>{t.slotText}</p>
            <div className="tags">
              <span>HTML5</span>
              <span>AI & Indie</span>
            </div>
            <Link href={`/${locale}/about`} className="text-link">
              {t.learn}
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
        <div className="platform-strip">
          <div>
            <MonitorPlay />
            <span>
              <strong>{t.webGames}</strong>
              <small>{t.webGamesText}</small>
            </span>
          </div>
          <div>
            <Layers3 />
            <span>
              <strong>{t.madeByYou}</strong>
              <small>{t.madeByYouText}</small>
            </span>
          </div>
          <span className="strip-tag">
            <i />
            {t.noInstall}
          </span>
        </div>
        <section className="genre-section">
          <div className="section-heading">
            <h2>{t.browseCategory}</h2>
            <Link href={`/${locale}#catalog`}>
              {t.viewAll}
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="genre-grid">
            {genres.map((g) => (
              <Link
                className={`genre-card genre-${g.id} ${genre === g.id ? "chosen" : ""}`}
                href={`/${locale}?genre=${g.id}#catalog`}
                key={g.id}
              >
                <g.icon strokeWidth={1.15} />
                <span>{t[g.id]}</span>
                <ArrowRight className="genre-arrow" size={16} />
              </Link>
            ))}
          </div>
        </section>
        <section className="catalog-section" id="catalog">
          <nav className="catalog-tabs" aria-label={t.discover}>
            {(["new", "browser", "ai"] as const).map((tab, i) => (
              <Link
                className={type === tab || (!type && i === 0) ? "active" : ""}
                href={`/${locale}?type=${tab}#catalog`}
                key={tab}
              >
                {t[tab]}
              </Link>
            ))}
            <span>0 {t.results}</span>
          </nav>
          {filtered && (
            <div className="filter-row">
              <span>
                {[
                  search && `“${search}”`,
                  genre && t[genre as (typeof genres)[number]["id"]],
                  type && t[type as "browser" | "ai" | "new"],
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <Link href={`/${locale}#catalog`}>{t.clear} ×</Link>
            </div>
          )}
          <div className="catalog-empty">
            <div className="empty-icon">
              <Gamepad2 size={35} strokeWidth={1.3} />
              <Sparkles size={17} />
            </div>
            <h3>{filtered ? t.noResults : t.noGames}</h3>
            <p>{filtered ? t.noResultsText : t.noGamesText}</p>
            <Link className="text-link" href={`/${locale}/studio`}>
              {t.creatorCta}
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
        <section className="creator-banner">
          <div className="creator-icon">
            <Code2 size={34} />
          </div>
          <div>
            <span className="eyebrow">FOR THE CREATORS</span>
            <h2>{t.creatorTitle}</h2>
            <p>{t.creatorText}</p>
          </div>
          <Link className="button secondary" href={`/${locale}/studio`}>
            {t.openStudio}
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </div>
  );
}
