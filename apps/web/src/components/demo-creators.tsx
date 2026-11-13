import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { demoGame } from "@/lib/demo-games";
import { demoWords } from "@/lib/demo-i18n";
import { previewWords } from "@/lib/preview-i18n";
import { DemoGameImage } from "./demo-game-image";
import { GamePreviewCard } from "./game-preview";

export function DemoCreators({ locale }: { locale: Locale }) {
  const t = previewWords(locale), common = demoWords(locale);
  const games = ["freetogame-3", "freetogame-475", "freetogame-560", "freetogame-345"].map(demoGame).filter((game) => game !== undefined);
  return <section className="demo-creators" aria-labelledby="creators-title">
    <div className="section-heading"><div><h2 id="creators-title">{t.creators}</h2><p>{t.creatorsNote}</p></div><span className="demo-badge">{t.sample}</span></div>
    <div className="creator-game-grid">{games.map((game) => <article className="creator-game-card" key={game.id}>
      <GamePreviewCard game={game} locale={locale} className="creator-game-link">
        <DemoGameImage src={game.screenshots[0] ?? game.thumbnail} alt="" sizes="(max-width: 700px) 80vw, 240px" fallback={common.imageUnavailable} />
        <div className="creator-game-info"><h3>{game.title}</h3><span>{game.genre}</span>
          <div className="creator-identity"><b aria-hidden="true">{game.developer.split(" ").slice(0, 2).map((word) => word[0]).join("")}</b><span>{game.developer}</span></div>
        </div>
      </GamePreviewCard>
      <Link className="creator-game-more" href={`/${locale}/demo?q=${encodeURIComponent(game.developer)}#catalog`}>{t.creatorGames}<ArrowRight size={14} /></Link>
    </article>)}</div>
  </section>;
}
