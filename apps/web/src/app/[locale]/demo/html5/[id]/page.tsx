import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isLocale } from "@/lib/i18n";
import { y8Category } from "@/lib/y8-catalog";
import { DemoGameImage } from "@/components/demo-game-image";
import { y8Game, y8Games, y8Cover } from "@/lib/y8-demo";
import { y8Words } from "@/lib/y8-i18n";
import { Y8Player } from "@/components/y8-player";
import "@/app/styles/y8-demo.css";

export default async function Html5Demo({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const game = y8Game(id);
  if (!game) notFound();
  const t = y8Words(locale);
  const related = y8Games.filter(item => item.id !== id && y8Category[item.id] === y8Category[id]).slice(0, 4);
  return <div className="content-width y8-page">
    <Link className="text-link" href={`/${locale}/demo/html5`}><ArrowLeft size={16} />{t.back}</Link>
    <header className="y8-heading"><span className="demo-badge">{t.badge}</span><h1>{game.title}</h1><p>{t.descriptions[id]}</p></header>
    <div className="y8-detail"><Y8Player key={game.id} game={game} locale={locale} />
      <aside className="y8-sidebar"><h2>{t.controls}</h2><p>{t.instructions[id]}</p><p>{t.guestHelp}</p>
        {related.length > 0 && <h2>{t.more}</h2>}{related.map((item) =>
          <a className="y8-other y8-related" href={`/${locale}/demo/html5/${item.id}`} key={item.id}>
            <DemoGameImage src={y8Cover(item.id)} alt="" sizes="64px" fallback={t.imageUnavailable}/><strong>{item.title}</strong></a>)}
        <a className="y8-other" href={`/${locale}/demo/html5`}>{t.browse} →</a>
        <p>{t.rights}</p>
      </aside>
    </div>
  </div>;
}
