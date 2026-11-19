import { useState } from "react";
import { ChevronRight, LibraryBig } from "lucide-react";
import { matchesGame, searchKey } from "../../web/src/lib/game-search";
import { Art } from "./art";
import { metadata, type Game } from "./games";
import { words, type Lang } from "./strings";

type Sort = "suggested" | "az" | "za";
const pageSize = 12;

export function CatalogResults({ games, lang, search, library, ready, onSelect, reset, browse }: {
  games: Game[]; lang: Lang; search: string; library: boolean; ready: boolean;
  onSelect: (game: Game) => void; reset: () => void; browse: () => void;
}) {
  const t = words[lang];
  const [genre, setGenre] = useState("");
  const [sort, setSort] = useState<Sort>("suggested");
  const [shown, setShown] = useState(pageSize);
  const entries = games.map(game => ({
    game, info: metadata(game, lang), other: metadata(game, lang === "vi" ? "en" : "vi"),
  }));
  const genres = [...new Set(entries.map(entry => entry.info.genre).filter(Boolean))].sort((a,b) => a.localeCompare(b, lang));
  const tokens = searchKey(search).split(" ").filter(Boolean);
  const results = entries.filter(({game, info, other}) =>
    (!genre || info.genre === genre) && matchesGame(tokens, game.title, info.genre, other.genre, info.publisher),
  );
  if (sort !== "suggested") {
    results.sort((a,b) => a.game.title.localeCompare(b.game.title, lang, { numeric: true }) * (sort === "az" ? 1 : -1));
  } else if (tokens.length) {
    const rank = (title: string) => {
      const name = searchKey(title), query = tokens.join(" ");
      return name === query ? 0 : name.startsWith(query) ? 1 : tokens.every(token => name.includes(token)) ? 2 : 3;
    };
    results.sort((a,b) => rank(a.game.title) - rank(b.game.title));
  }

  function clear() {
    setGenre(""); setSort("suggested"); setShown(pageSize); reset();
  }
  return <section className="catalog browse-results" aria-labelledby="catalog-title">
    <div className="sectionbar">
      <div><h2 id="catalog-title">{library ? t.libraryTitle : t.collection}</h2>
        <span className="result-count" role="status">{results.length} {t.found}</span></div>
      <div className="catalog-options">
        <label>{t.genre}<select value={genre} onChange={e => { setGenre(e.target.value); setShown(pageSize); }}>
          <option value="">{t.allGenres}</option>
          {genres.map(name => <option key={name}>{name}</option>)}
        </select></label>
        <label>{t.sort}<select value={sort} onChange={e => { setSort(e.target.value as Sort); setShown(pageSize); }}>
          <option value="suggested">{t.suggested}</option><option value="az">A → Z</option><option value="za">Z → A</option>
        </select></label>
      </div>
    </div>
    {results.length ? <>
      <div className="rows">{results.slice(0, shown).map(({game, info}) =>
        <button className="game-row" key={game.id} onClick={() => onSelect(game)}>
          <span className="thumb"><Art game={game}/></span>
          <span><b>{game.title}</b><small>{[info.genre, game.source.kind === "BUNDLED" ? (ready ? t.ready : t.offline) : t.net].filter(Boolean).join(" · ")}</small></span>
          <ChevronRight size={16} aria-hidden="true"/>
        </button>
      )}</div>
      {shown < results.length && <button className="more-results" onClick={() => setShown(n => n + pageSize)}>
        {t.showMore} ({Math.min(pageSize, results.length - shown)})
      </button>}
    </> : <div className="empty">
      <LibraryBig aria-hidden="true" />
      <h3>{library && !games.length && !search ? t.emptyLib : t.nothing}</h3>
      {library && !games.length && !search ? <><p>{t.emptyHint}</p><button onClick={browse}>{t.back}</button></> : <button onClick={clear}>{t.clear}</button>}
    </div>}
  </section>;
}
