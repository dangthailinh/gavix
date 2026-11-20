import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Download, MonitorDown } from "lucide-react";
import { offlineGames, offlineWords } from "../lib/offline-ai";
import { matchesGame, searchKey } from "../lib/game-search";
import type { Locale } from "../lib/i18n";
import "../app/styles/offline-games.css";

export function OfflineGames({ locale, query = "", selected, installer }: {
  locale: Locale; query?: string; selected?: string; installer?: string;
}) {
  const t = offlineWords[locale];
  const tokens = searchKey(query).split(" ").filter(Boolean);
  const games = offlineGames.filter(game => (!selected || game.slug === selected) &&
    matchesGame(tokens, game.title, game[locale], ...game.genres));
  const base = `/${locale}/offline-games`;
  return <div className="content-width offline-page">
    <header><MonitorDown size={26} aria-hidden="true" /><h1>{t.title}</h1></header>
    <p>{t.help}</p>
    {installer ? <a className="button secondary" href={installer} download><Download size={16}/>{t.setup}</a> : <p>{t.noBuild}</p>}
    <form action={base} role="search"><label>{t.search}<input name="q" type="search" defaultValue={query} maxLength={100}/></label><button className="button secondary">{locale === "vi" ? "Tìm" : "Search"}</button></form>
    {selected && <Link className="text-link" href={base}>{t.all}</Link>}
    <div className="offline-grid">{games.map(game => <article key={game.slug}>
      <Image src={`/offline-ai/${game.slug}.webp`} alt="" width={640} height={360}/>
      <div><small>{t.local} · {(game.bytes / 1048576).toFixed(1)} MiB</small>
        <h2>{game.title}</h2>{game[locale] && <p>{game[locale]}</p>}{game.saveVi && <p>{locale === "vi" ? game.saveVi : game.saveEn}</p>}
        <div className="offline-links"><a className="button primary" href={`gavix://install/${game.slug}`}><MonitorDown size={16}/>{t.open}</a>
        <a className="text-link" href={game.playUrl} rel="noreferrer" target="_blank">{t.browser}<ArrowUpRight size={15}/></a></div></div>
    </article>)}</div>
    {!games.length && <p role="status">{t.empty}</p>}
  </div>;
}
