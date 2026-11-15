import { ArrowRight, Play } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { y8Game } from "@/lib/y8-demo";
import { y8Words } from "@/lib/y8-i18n";
import { DemoGameImage } from "./demo-game-image";
import "@/app/styles/y8-demo.css";

export function Y8Collection({ locale }: { locale: Locale }) {
  const t = y8Words(locale);
  return <section className="y8-collection" aria-labelledby="y8-collection-title">
    <div className="section-heading"><div><span className="demo-badge">{t.badge}</span><h2 id="y8-collection-title">{t.instant}</h2></div>
      <a className="text-link" href={`/${locale}/demo/html5`}>{t.browse}<ArrowRight size={16} /></a></div>
    <div className="y8-mini-grid">{["puppy_match_html5", "world_flags_quiz_webgl", "neon_jump_webgl"].map((id) => {
      const game = y8Game(id);
      if (!game) return null;
      return <a className="y8-mini" key={id} href={`/${locale}/demo/html5/${id}`}>
        <DemoGameImage src={game.thumbnail} alt="" sizes="(max-width: 640px) 90vw, 300px" fallback={t.imageUnavailable} />
        <div><h3>{game.title}</h3><span><Play size={14} />{t.play}</span></div>
      </a>;
    })}</div>
    <p>{t.guest} · Y8</p>
  </section>;
}
