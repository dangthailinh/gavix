import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, MessageSquare, Star } from "lucide-react";
import { searchKey } from "../../web/src/lib/game-search";
import { y8Words } from "../../web/src/lib/y8-i18n";
import { Art } from "./art";
import { metadata, type Game } from "./games";
import { shelfWords } from "./launcher-shelves";
import { command } from "./native";
import type { Lang } from "./strings";

type Feed = "reviews" | "comments";
type Page<T> = { items: T[]; hasMore: boolean };
type Hub = { gameId: string; title: string };
type Entry = { id: string; body: string; author: {displayName: string}; createdAt: string; rating: number | null };

function useCommunityPage<T>(method: string, args: Record<string,string|number>) {
  const [page, setPage] = useState(0), [retry, reload] = useState(0);
  const [result, setResult] = useState<Page<T>>(), [error, setError] = useState("");
  const key = JSON.stringify(args);
  useEffect(() => {
    let active = true;
    setResult(undefined); setError("");
    const timer = window.setTimeout(() => {
      command<Page<T>>(method, { ...JSON.parse(key), page }).then(data => {
        if (active) setResult(data);
      }).catch(e => { if (active) setError(String(e)); });
    }, 140);
    return () => { active = false; window.clearTimeout(timer); };
  }, [key, method, page, retry]);
  return { result, error, page, setPage, retry: () => reload(n => n+1) };
}

function LivePage<T>({ data, lang, children, empty }: {
  data: ReturnType<typeof useCommunityPage<T>>; lang: Lang; children: React.ReactNode; empty: string;
}) {
  const t = shelfWords[lang], { result, error, page, setPage } = data;
  return <>
    {error ? <p role="status" className="community-status">{error==="gateway" ? t.blocked : t.fail}
      <button onClick={data.retry}>{t.retry}</button></p>
    : !result ? <p role="status" className="community-status">{t.loading}</p>
    : result.items.length ? children : <p className="community-status">{empty}</p>}
    {(page > 0 || result?.hasMore) && <div className="shelf-controls">
      <button disabled={!page} aria-label={t.prev} onClick={()=>setPage(page-1)}><ChevronLeft/></button>
      <span>{page+1}</span><button disabled={!result?.hasMore} aria-label={t.next} onClick={()=>setPage(page+1)}><ChevronRight/></button>
    </div>}
  </>;
}
function Discussion({ id, feed, lang }: { id: string; feed: Feed; lang: Lang }) {
  const data = useCommunityPage<Entry>("community_entries", { id, feed });
  return <LivePage data={data} lang={lang} empty={shelfWords[lang].noEntries}>
    <div className="community-grid">{data.result?.items.map(e=><article className="community-post" key={e.id}>
      <header><strong>{e.author.displayName}</strong>{e.rating != null && <span><Star size={14}/>{e.rating}/5</span>}</header>
      <p>{e.body}</p><time dateTime={e.createdAt}>{new Date(e.createdAt).toLocaleDateString(lang==="vi"?"vi-VN":"en-GB")}</time>
    </article>)}</div>
  </LivePage>;
}
function Hubs({ query, feed, lang }: { query: string; feed: Feed; lang: Lang }) {
  const data = useCommunityPage<Hub>("community_hubs", { query });
  const [id, select] = useState("");
  const found = data.result?.items.find(h=>h.gameId===id) ?? data.result?.items[0];
  return <LivePage data={data} lang={lang} empty={shelfWords[lang].empty}>
    {found && <div className="hub-toolbar"><label>{shelfWords[lang].hubs}
      <select value={found.gameId} onChange={e=>select(e.target.value)}>
        {data.result?.items.map(h=><option key={h.gameId} value={h.gameId}>{h.title}</option>)}
      </select></label></div>}
    {found && <Discussion key={found.gameId+feed} id={found.gameId} feed={feed} lang={lang}/>}
  </LivePage>;
}
export function CommunityView({ lang, search, games, select }: {
  lang: Lang; search: string; games: Game[]; select: (game: Game) => void;
}) {
  const t = shelfWords[lang];
  const [tab, setTab] = useState<"guides" | Feed>("guides"), [failure, setFailure] = useState(false);
  const [limit, setLimit] = useState(8);
  const guides = y8Words(lang).instructions;
  const entries = games.flatMap(game => {
    const text = game.source.kind === "Y8" && guides[game.source.sourceId];
    return text && searchKey(game.title+" "+metadata(game,lang).genre).includes(searchKey(search)) ? [{game,text}] : [];
  });
  return <section className="community-view">
    <div className="community-toolbar"><div className="community-tabs" role="group" aria-label={t.community}>
      {(["guides","reviews","comments"] as const).map((kind,i)=>{
        const Icon=[BookOpen,Star,MessageSquare][i];
        return <button key={kind} aria-pressed={tab===kind} onClick={()=>setTab(kind)}><Icon size={16}/>{t[kind]}</button>;
      })}</div>
      <button className="secondary-action" onClick={()=>{setFailure(false);void command("open_community",{lang}).catch(()=>setFailure(true));}}>
        {t.browseWeb}<ArrowUpRight size={15}/></button>
    </div>
    {failure && <p role="alert">{t.fail}</p>}
    {tab==="guides" ? <>
      <div className="community-grid">{entries.slice(0,limit).map(({game,text})=><article className="community-guide" key={game.id}>
        <button onClick={()=>select(game)}><span className="guide-art"><Art game={game}/></span>
          <span><small>{metadata(game,lang).genre}</small><strong>{game.title}</strong></span><ArrowUpRight size={16}/></button>
        <p>{text}</p>
      </article>)}</div>
      {!entries.length && <p className="community-status">{t.empty}</p>}
      {entries.length>limit && <button className="more-results" onClick={()=>setLimit(limit+8)}>{t.more}</button>}
    </> : <Hubs key={search} query={search} lang={lang} feed={tab}/>}
  </section>;
}
