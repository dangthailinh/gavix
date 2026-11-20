import { ArrowRight } from "lucide-react";
import { StoreShelves } from "./store-shelves";
import { InstantCard, InstantShelf } from "../../web/src/components/instant-shelf";
import { displayText, instantIds } from "../../web/src/lib/store-selection";
import { y8Category } from "../../web/src/lib/y8-catalog";
import { y8Words } from "../../web/src/lib/y8-i18n";
import { Art } from "./art";
import { metadata, type Game } from "./games";
import { words, type Lang } from "./strings";
import "../../web/src/app/styles/discovery-display.css";

export function DiscoverySections({ games, lang, busy, play, select, browse, recent, offline }: {
  offline: (title: string) => void; games: Game[]; lang: Lang; busy: boolean; play: (g: Game) => void;
  select: (g: Game) => void; browse: (genre?: string) => void; recent?: Game;
}) {
  const t = displayText(lang);
  const published = new Map(games.flatMap(g => g.source.kind === "Y8" ? [[g.source.sourceId, g] as const] : []));
  const pick = (ids: readonly string[]) => ids.flatMap(id => published.get(id) ?? []);
  const shelf = pick(instantIds);
  return <>
    <StoreShelves lang={lang} select={offline}/>
    {recent && <div className="recent-game"><span>{words[lang].recent}</span>
      <button disabled={busy} onClick={() => play(recent)}>{recent.title}<ArrowRight size={15}/></button></div>}
    {shelf.length > 0 && <InstantShelf locale={lang} browse={<button className="gx-shelf-more" onClick={() => browse()}>{t.all}<ArrowRight size={14}/></button>}>
      {shelf.map(game => <button key={game.id} className="gx-pick" onClick={() => select(game)}>
        <InstantCard image={<Art game={game}/>} title={game.title} genre={metadata(game, lang).genre} source={`Y8 · ${words[lang].net}`}/>
      </button>)}
    </InstantShelf>}
    {shelf.length > 0 && <div className="genre-shelves">
      {(["puzzle", "action", "creative"] as const).map(category => {
        const name = y8Words(lang).categories[category];
        const picks = games.filter(g => g.source.kind === "Y8" && y8Category[g.source.sourceId] === category).slice(0, 3);
        if (!picks.length) return null;
        return <section key={category}><h2><button onClick={() => browse(name)}>{name}<ArrowRight size={16}/></button></h2>
          {picks.map(game => <button key={game.id} className="genre-pick" onClick={() => select(game)}>
            <span><Art game={game}/></span><strong>{game.title}</strong>
          </button>)}
        </section>;
      })}
    </div>}
  </>;
}
