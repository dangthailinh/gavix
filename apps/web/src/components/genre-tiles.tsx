import Link from "next/link";
import { ArrowRight, Box, Compass, Gamepad2, Puzzle, Swords } from "lucide-react";
import { words, type Locale } from "@/lib/i18n";
import { previewWords } from "@/lib/preview-i18n";
import { catalogHref, type CatalogQuery } from "@/lib/catalog-query";
import { demoGame } from "@/lib/demo-games";
import { demoWords } from "@/lib/demo-i18n";
import { DemoGameImage } from "./demo-game-image";

const genres = [
  { id: "action", icon: Swords, game: "freetogame-3", caption: "categoryAction" },
  { id: "adventure", icon: Compass, game: "freetogame-475", caption: "categoryAdventure" },
  { id: "puzzle", icon: Puzzle, game: "", caption: "categoryPuzzle" },
  { id: "casual", icon: Gamepad2, game: "freetogame-523", caption: "categoryCasual" },
  { id: "simulation", icon: Box, game: "freetogame-560", caption: "categorySimulation" },
] as const;

export function GenreTiles({ locale, base, query, demo }: { locale: Locale; base: string; query: CatalogQuery; demo: boolean }) {
  const t = words(locale), preview = previewWords(locale);
  return <section className="genre-section" aria-labelledby="genre-title">
    <div className="section-heading"><div><h2 id="genre-title">{t.browseCategory}</h2>{demo && <p className="genre-intro">{preview.categoryNote}</p>}</div>
      <Link href={`${base}#catalog`}>{t.viewAll}<ArrowRight size={14} /></Link>
    </div>
    <div className="genre-grid genre-decor-grid">{genres.map((item) => {
      const art = demo ? demoGame(item.game) : undefined;
      return <Link className={`genre-card genre-decor genre-${item.id}`} key={item.id} aria-current={query.genre === item.id ? "page" : undefined}
        href={catalogHref(base, query, { genre: item.id })}>
        {art && <DemoGameImage src={art.screenshots[0] ?? art.thumbnail} alt="" sizes="(max-width: 700px) 160px, 220px" fallback={demoWords(locale).imageUnavailable} />}
        <item.icon className="genre-art-icon" size={70} strokeWidth={0.8} aria-hidden="true" />
        <span className="genre-art-label">{t[item.id]}</span>{demo && <small>{preview[item.caption]}</small>}
      </Link>;
    })}</div>
  </section>;
}
