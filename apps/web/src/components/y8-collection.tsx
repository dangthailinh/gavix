import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { instantIds, displayText } from "@/lib/store-selection";
import { InstantShelf, InstantCard } from "./instant-shelf";
import { y8Games, y8Game, y8Cover } from "@/lib/y8-demo";
import { y8Category } from "@/lib/y8-catalog";
import { y8Words } from "@/lib/y8-i18n";
import { storeWords } from "@/lib/store-i18n";
import { DemoGameImage } from "./demo-game-image";
import { PreviewTrigger } from "./game-preview";
import "@/app/styles/store-shelves.css";

export function Y8Collection({ locale }: { locale: Locale }) {
  const t = y8Words(locale), store = storeWords(locale);
  const base = `/${locale}/demo/html5`;
  const art = y8Game("neon_jump_webgl");
  const shelves = [
    { title: store.puzzles, href: `${base}?category=puzzle`, games: y8Games.filter(game => y8Category[game.id] === "puzzle").slice(0, 3) },
    { title: store.picks, href: base, games: ["world_flags_quiz_webgl", "ping_pong_3d_webgl", "car_push_driving"].flatMap(id => y8Game(id) ?? []) },
  ];

  return <>
    <InstantShelf locale={locale} browse={<a className="gx-shelf-more" href={base}>{displayText(locale).all}<ChevronRight size={15}/></a>}>
      {instantIds.flatMap(id => y8Game(id) ?? []).map(game => <a className="gx-pick" href={`${base}/${game.id}`} key={game.id}>
        <InstantCard title={game.title} genre={t.categories[y8Category[game.id]]} source={`Y8 · ${store.browser}`}
          image={<DemoGameImage src={y8Cover(game.id)} alt="" sizes="(max-width: 560px) 78vw, 31vw" fallback={t.imageUnavailable}/>}/>
      </a>)}
    </InstantShelf>
    <section className="store-shelves" aria-labelledby="instant-heading">
    <Link className="shelf-feature" href={base}>
      {art && <DemoGameImage src={y8Cover(art.id)} alt="" sizes="(max-width: 720px) 100vw, 30vw" fallback={t.imageUnavailable} />}
      <div className="shelf-feature-copy"><span>{store.arcadeShelf}</span><h2 id="instant-heading">{t.instant}</h2>
        <span className="shelf-feature-action">{store.browseShelf}<ArrowUpRight size={16} /></span></div>
    </Link>
    {shelves.map(shelf => <section className="shelf-column" key={shelf.title}>
      <h3><Link href={shelf.href}>{shelf.title}<ChevronRight size={18} /></Link></h3>
      <ul>{shelf.games.map(game => {
        const genre = t.categories[y8Category[game.id]], href = `${base}/${game.id}`;
        return <li key={game.id}><PreviewTrigger locale={locale} game={{
          title: game.title, description: t.descriptions[game.id], genre, platform: store.browser, href,
        }}>
          <a className="shelf-row" href={href}>
            <DemoGameImage src={y8Cover(game.id)} alt="" sizes="64px" fallback={t.imageUnavailable} />
            <span><strong>{game.title}</strong><small>{genre}</small></span>
          </a>
        </PreviewTrigger></li>;
      })}</ul>
    </section>)}
  </section></>;
}
