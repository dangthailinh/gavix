import { useEffect, useState, type ReactNode } from "react";
import { Gamepad2, LayoutGrid, List, Play, Settings2 } from "lucide-react";
import { matchesGame, searchKey } from "../../web/src/lib/game-search";
import { artwork, metadata, type Game } from "./games";
import { offlineMetadata, packageCover, recentIds, shelfWords } from "./launcher-shelves";
import { size, type Release } from "./package-ui";
import type { Lang } from "./strings";

export type SavedLibrary = { games: Game[]; play: (game: Game) => void; details: (game: Game) => void };
type Entry = {
  id: string; title: string; image?: string | null; info: string; description: string;
  play: () => void; details: (button: HTMLButtonElement) => void;
};
function Thumb({ entry }: { entry: Entry }) {
  return entry.image ? <img src={entry.image} alt="" loading="lazy"/> : <Gamepad2 aria-hidden/>;
}
export function LibraryLayout({ lang, search, releases, saved, play, details, busy, children }: {
  lang: Lang; search: string; releases: Release[]; saved?: SavedLibrary; busy: boolean;
  play: (release: Release) => void; details: (release: Release, button: HTMLButtonElement) => void; children: ReactNode;
}) {
  const t = shelfWords[lang];
  const [choice, choose] = useState(""), [history, setHistory] = useState(recentIds);
  const [expanded, expand] = useState(false);
  useEffect(() => {
    const refresh = () => setHistory(recentIds());
    window.addEventListener("gavix:played", refresh);
    return () => window.removeEventListener("gavix:played", refresh);
  }, []);
  const entries: Entry[] = releases.map(release => {
    const game = offlineMetadata.get(release.gameId);
    return { id: release.gameId, title: release.title, image: packageCover(release.gameId),
      info: [game?.genres[0], size(release.bytes), t.installed].filter(Boolean).join(" · "),
      description: game?.[lang] || "", play: () => play(release), details: button => details(release, button) };
  });
  for (const game of saved?.games ?? []) {
    if (entries.some(entry => entry.id === game.id)) continue;
    const meta = metadata(game, lang);
    entries.push({ id: game.id, title: game.title, image: artwork(game), description: meta.description,
      info: [meta.genre, game.source.kind === "BUNDLED" ? t.installed : t.online].filter(Boolean).join(" · "),
      play: () => saved!.play(game), details: () => saved!.details(game) });
  }
  const tokens = searchKey(search).split(" ").filter(Boolean);
  const matching = entries.filter(g => matchesGame(tokens,g.title,g.info,g.description));
  const recent = history.flatMap(id => matching.find(g => g.id === id) ?? []);
  const selected = matching.find(g => g.id === choice);
  const shown = selected ?? recent[0] ?? matching[0];
  function select(id: string) { choose(id); expand(false); }
  return <div className="library-layout">
    <div className="library-index">
      <button className="index-toggle" aria-expanded={expanded} aria-controls="game-index" onClick={()=>expand(!expanded)}>
        <List size={17}/>{t.index}<small>{matching.length}</small>
      </button>
      <nav id="game-index" aria-label={t.index} className={expanded ? "index-open" : ""}>
        <button className="index-home" aria-pressed={!selected} onClick={()=>select("")}><LayoutGrid size={16}/>{t.overview}</button>
        <div className="index-caption">{t.all}<small>{matching.length}</small></div>
        <div className="index-scroll">{matching.slice().sort((a,b)=>a.title.localeCompare(b.title,lang,{numeric:true})).map(g =>
          <button key={g.id} aria-pressed={g.id===selected?.id} onClick={()=>select(g.id)}>
            <span className="index-art"><Thumb entry={g}/></span><span>{g.title}</span>
          </button>)}</div>
      </nav>
    </div>
    <div className="library-content">
      {shown && <section className="library-feature" aria-label={shown.title}>
        <div className="library-feature-art"><Thumb entry={shown}/></div>
        <div className="library-feature-copy"><small>{shown.info}</small><h2>{shown.title}</h2>
          {shown.description && <p>{shown.description}</p>}
          <div><button className="primary" disabled={busy} onClick={shown.play}><Play size={15}/>{t.play}</button>
            <button className="secondary-action" onClick={e=>shown.details(e.currentTarget)}><Settings2 size={16}/>{t.manage}</button></div>
        </div>
      </section>}
      {recent.length > 0 && <section className="library-recent"><div className="shelf-head"><h2>{t.recent}</h2></div>
        <div className="recent-strip">{recent.map(g=><button key={g.id} onClick={()=>select(g.id)}><Thumb entry={g}/><span>{g.title}</span></button>)}</div>
      </section>}
      {children}
    </div>
  </div>;
}
