import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";
import { DemoGameImage } from "@/components/demo-game-image";
import { isLocale } from "@/lib/i18n";
import { y8Games, y8Source } from "@/lib/y8-demo";
import { y8Words } from "@/lib/y8-i18n";
import "@/app/styles/y8-demo.css";

export default async function Html5Demos({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = y8Words(locale);
  return <div className="content-width y8-page">
    <Link className="text-link" href={`/${locale}/demo`}><ArrowLeft size={16} />{t.back}</Link>
    <header className="y8-heading"><span className="demo-badge">{t.badge}</span><h1>{t.title}</h1><p>{t.intro}</p></header>
    {/* Full navigation applies the detail page's narrowly scoped frame CSP. */}
    <div className="y8-catalog">{y8Games.map((game) => <a className="y8-card" key={game.id} href={`/${locale}/demo/html5/${game.id}`}>
      <DemoGameImage src={game.thumbnail} alt="" sizes="(max-width: 640px) 90vw, 360px" fallback={t.imageUnavailable} />
      <div><span className="demo-badge">{game.technology === "html5" ? "HTML5" : "WebGL"} · Y8</span>
        <h2>{game.title}</h2><p>{t.descriptions[game.id]}</p><span className="text-link"><Play size={16} />{t.play}</span></div>
    </a>)}</div>
    <aside className="y8-disclosure"><p>{t.privacy}</p><p>{t.rights}</p>
      <a className="text-link" href={y8Source.url} target="_blank" rel="noopener noreferrer">{t.source}<ArrowUpRight size={15} /></a>
      <small>{t.date} {new Date(y8Source.fetchedAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC" })}</small>
    </aside>
  </div>;
}
