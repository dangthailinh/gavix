import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, HardDrive } from "lucide-react";
import { offlineGames } from "../../web/src/lib/offline-ai";
import { packageCover, shelfWords } from "./launcher-shelves";
import { size } from "./package-ui";
import type { Lang } from "./strings";

const features = ["cruising-bones","the-last-match","turbo-tails","jade-road"]
  .flatMap(slug => offlineGames.filter(game => game.slug === slug));
const light = offlineGames.filter(game => game.bytes < 10 * 1048576);
export function StoreShelves({ lang, select }: { lang: Lang; select: (title: string) => void }) {
  const [feature, setFeature] = useState(0), [page, setPage] = useState(0);
  const t = shelfWords[lang], game = features[feature];
  const pages = Math.ceil(light.length / 5);
  return <div className="store-shelves">
    {game && <section aria-labelledby="spotlight-title">
      <div className="shelf-head"><h2 id="spotlight-title">{t.spotlight}</h2>
        <div className="shelf-controls">
          <button aria-label={t.prev} onClick={() => setFeature((feature + features.length - 1) % features.length)}><ChevronLeft/></button>
          <span>{feature+1} / {features.length}</span>
          <button aria-label={t.next} onClick={() => setFeature((feature+1) % features.length)}><ChevronRight/></button>
        </div>
      </div>
      <div className="store-feature">
        <button className="feature-poster" onClick={() => select(game.title)} aria-label={t.seeGame + " · " + game.title}>
          <img src={packageCover(game.gameId)} alt=""/>
        </button>
        <div className="feature-info">
          <span className="feature-kind"><HardDrive size={15}/>{t.downloadable}</span>
          <h3>{game.title}</h3>{game[lang] && <p>{game[lang]}</p>}
          <small>{[...game.genres.slice(0, 2), size(game.bytes)].join(" · ")}</small>
          <button className="primary" onClick={() => select(game.title)}>{t.seeGame}<ArrowUpRight size={16}/></button>
        </div>
      </div>
      <div className="feature-dots">{features.map((g,i) => <button key={g.slug} aria-label={g.title}
        aria-pressed={i===feature} onClick={() => setFeature(i)}><span/></button>)}</div>
    </section>}
    {pages>0 && <section className="small-shelf" aria-labelledby="light-title">
      <div className="shelf-head"><h2 id="light-title">{t.light}</h2>
        <div className="shelf-controls"><button disabled={!page} aria-label={t.prev} onClick={()=>setPage(page-1)}><ChevronLeft/></button>
          <button disabled={page+1>=pages} aria-label={t.next} onClick={()=>setPage(page+1)}><ChevronRight/></button></div></div>
      <div className="shelf-capsules">{light.slice(page*5,page*5+5).map(g=><button key={g.slug} onClick={()=>select(g.title)}>
        <img src={packageCover(g.gameId)} alt=""/><strong>{g.title}</strong><small>{size(g.bytes)}</small>
      </button>)}</div>
    </section>}
  </div>;
}
