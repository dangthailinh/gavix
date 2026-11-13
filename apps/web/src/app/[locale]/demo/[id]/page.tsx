import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { DemoNotice } from "@/components/demo-catalog";
import { DemoGallery } from "@/components/demo-gallery";
import { DemoGameImage } from "@/components/demo-game-image";
import { demoGame } from "@/lib/demo-games";
import { demoWords } from "@/lib/demo-i18n";
import { isLocale } from "@/lib/i18n";

export default async function DemoDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const game = demoGame(id);
  if (!game) notFound();
  const t = demoWords(locale);
  return <div className="content-width demo-detail">
    <DemoNotice locale={locale} />
    <Link className="text-link" href={`/${locale}/demo#catalog`}><ArrowLeft size={15} />{t.back}</Link>
    <div className="demo-detail-heading"><h1>{game.title}</h1><span className="demo-badge">{t.detailTitle}</span></div>
    <div className="demo-detail-grid"><DemoGallery game={game} locale={locale} />
      <aside className="demo-detail-sidebar">
        <DemoGameImage src={game.thumbnail} alt={game.title} sizes="(max-width: 900px) 90vw, 300px" fallback={t.imageUnavailable} />
        <p lang="en">{game.description}</p>
        <dl>{[[t.developer, game.developer], [t.publisher, game.publisher], [t.genre, game.genre],
          [t.platform, game.platform === "browser" ? t.browser : t.windows],
          [t.released, new Date(`${game.releaseDate}T00:00:00Z`).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC" })],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <a className="button primary" href={game.sourceUrl} target="_blank" rel="noopener noreferrer">{t.external}<ArrowUpRight size={16} /></a>
        <small>{t.externalNote}</small>
      </aside>
    </div>
    <section className="demo-about"><h2>{t.description}</h2><p lang="en">{game.description}</p>
      <p className="demo-attribution">{t.originalText} {t.source} <a href={game.sourceUrl} target="_blank" rel="noopener noreferrer">FreeToGame</a>. {t.rights}</p>
    </section>
  </div>;
}
