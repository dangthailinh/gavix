import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  Download,
  Gamepad2,
  Globe,
  LibraryBig,
  Monitor,
  Play,
  Search,
  X,
} from "lucide-react";
import { command } from "./native";
import { PackagePanel } from "./package-panel";
import { AccountMenu } from "./account-menu";
import { AiShelf, fromAi, type AiRecord } from "./ai-shelf";
import { Art } from "./art";
import { words, type Lang } from "./strings";
import { animalId, circuit, metadata, type Game, type PublisherGame } from "./games";
import "./style.css";

type Mode = "online" | "offline";
type Tab = "discover" | "library" | "downloads";
const mode = (game: Game): Mode => game.source.kind === "BUNDLED" ? "offline" : "online";
function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* The launcher still works in this session. */
  }
}
function App() {
  const [lang, setLang] = useState<Lang>(read("lang") === "en" ? "en" : "vi");
  const t = words[lang];
  const [tab, setTab] = useState<Tab>("discover"),
    [featured, feature] = useState<Game>(circuit);
  const [games, setGames] = useState<Game[]>([circuit]);
  const [aiGames,setAiGames]=useState<Game[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [recentId, setRecent] = useState(() => {
    const last = read("recent");
    return last === "online" ? animalId : last === "offline" ? circuit.id : last;
  });
  const recent = [...games,...aiGames].find(game => game.id === recentId);
  const [filter, setFilter] = useState<Mode | "all">("all"),
    [search, setSearch] = useState("");
  const [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [message, notify] = useState("");
  const [detail, setDetail] = useState<Game | null>(null),
    [icon, setIcon] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    command<PublisherGame[]>("desktop_catalog").then(items => {
      const featuredGame = items.find(game => game.id === animalId);
      const rest = items.filter(game => game !== featuredGame);
      setGames(featuredGame ? [featuredGame, circuit, ...rest] : [circuit, ...rest]);
      if (featuredGame) feature(featuredGame);
    }).catch(() => notify(words[lang].failed));
    command<AiRecord[]>("saved_ai").then(items=>setAiGames(items.map(fromAi))).catch(()=>{});
    command<string[]>("saved_games").then(setSaved).catch(() => notify(words[lang].storage));
    command<boolean>("installed")
      .then(setReady)
      .catch(() => {});
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    remember("lang", lang);
  }, [lang]);
  useEffect(() => {
    if (detail) dialog.current?.showModal();
    else dialog.current?.close();
  }, [detail]);
  const genre = (g: Game) => metadata(g, lang).genre;
  const desc = (g: Game) => metadata(g, lang).description;
  const action = (g: Game) =>
    g.source.kind==="AI" ? (lang==="vi"?"Mở trên GAVIX":"Open on GAVIX") : mode(g) === "online" ? t.onlinePlay : ready ? t.play : t.install;
  async function saveGame(g: Game, keep: boolean) {
    setBusy(true);
    try {
      await command("set_saved", {id: g.id, saved: keep});
      setSaved(await command<string[]>("saved_games"));
      notify(keep ? t.saved : t.removed);
    } catch (e) { fail(e); }
    finally { setBusy(false); }
  }
  function fail(error: unknown) {
    const code = String(error);
    if (code === "install") setReady(false);
    notify(
      (
        {
          desktop: t.desktopOnly,
          install: t.needsInstall,
          storage: t.storage,
          exists: t.exists,
          window: t.openError,
        } as Record<string, string>
      )[code] ?? t.failed,
    );
  }
  async function shortcut(g: Game) {
    try {
      await command("create_shortcut", { id: g.id, lang });
      setSaved(await command<string[]>("saved_games"));
      notify(t.created);
    } catch (e) {
      fail(e);
    }
  }
  async function start(g: Game) {
    if (busy) return;
    if (mode(g) === "offline" && !ready) {
      setDetail(g);
      return;
    }
    setBusy(true);
    try {
      await command("launch_game", { id: g.id, lang });
      setRecent(g.id);
      remember("recent", g.id);
      setDetail(null);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }
  async function install() {
    if (busy) return;
    setBusy(true);
    notify("");
    try {
      await command("install_sample");
      setReady(true);
      setDetail(null);
      notify(t.installed);
      if (icon) await shortcut(circuit);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }
  function navigate(next: Tab) {
    setTab(next);
    setSearch("");
    notify("");
    setFilter("all");
  }
  const list = (tab==="library" ? [...games,...aiGames] : games).filter(
    (g) =>
      (tab !== "library" || (mode(g) === "offline" ? ready : saved.includes(g.id))) &&
      (filter === "all" || filter === mode(g)) &&
      (g.title + " " + genre(g))
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const row = (g: Game) => (
    <button className="game-row" key={g.id} onClick={() => { notify(""); setDetail(g); }}>
      <span className="thumb">
        <Art game={g} />
      </span>
      <span>
        <b>{g.title}</b>
        <small>
          {genre(g)} · {mode(g) === "online" ? t.net : ready ? t.ready : t.offline}
        </small>
      </span>
      <ChevronRight size={17} />
    </button>
  );
  return (
    <>
      <header className="appbar">
        <img className="logo" src="/gavix.png" alt="GAVIX" />
        <nav aria-label="GAVIX">
          {(["discover", "library", "downloads"] as const).map((key, i) => {
            const Icon = [Compass, LibraryBig, ArrowDownToLine][i];
            return (
              <button
                key={key}
                aria-current={key === tab ? "page" : undefined}
                onClick={() => navigate(key)}
              >
                <Icon size={17} />
                {t[key]}
              </button>
            );
          })}
        </nav>
        <AccountMenu lang={lang}/>
        <label className="search">
          <Search size={16} />
          <input
            type="search"
            aria-label={t.search}
            placeholder={t.search}
            value={search}
            onChange={(e) => {
              if (tab === "downloads") setTab("discover");
              setSearch(e.target.value);
            }}
          />
        </label>
        <button
          className="language"
          title={t.switch}
          onClick={() => setLang(lang === "vi" ? "en" : "vi")}
        >
          <Globe size={15} />
          {lang.toUpperCase()}
        </button>
      </header>
      <main>
        <h1>{t[tab]}</h1>
        {tab === "discover" && !search && (
          <section className="feature-layout">
            <article className={"feature " + mode(featured)}>
              <div className="hero-art" key={featured.id}>
                <Art game={featured} />
              </div>
              <div className="scrim" />
              <div className="feature-copy">
                <div className="meta">
                  <span>{metadata(featured, lang).publisher}</span> / {genre(featured)}
                </div>
                <h2>{featured.title}</h2>
                <p>{desc(featured)}</p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => start(featured)}
                >
                  {mode(featured) === "offline" && !ready ? (
                    <Download size={16} />
                  ) : (
                    <Play size={16} />
                  )}{" "}
                  {action(featured)}
                </button>
              </div>
            </article>
            <aside>
              <h3>{t.select}</h3>
              {games.slice(0, 3).map((g) => (
                <button
                  type="button"
                  key={g.id}
                  className={"pick " + (g.id === featured.id ? "selected" : "")}
                  aria-pressed={g.id === featured.id}
                  onClick={() => feature(g)}
                >
                  <span className="thumb">
                    <Art game={g} />
                  </span>
                  <span>
                    <b>{g.title}</b>
                    <small>
                      {mode(g) === "online" ? t.online : t.offline} · {genre(g)}
                    </small>
                  </span>
                </button>
              ))}
              {recent && (
                <div className="resume">
                  <small>{t.recent}</small>
                  <button onClick={() => start(recent)}>
                    <Play size={15} />
                    {recent.title}
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </aside>
          </section>
        )}
        {tab !== "downloads" ? (
          <section className="catalog">
            <div className="sectionbar">
              <h2>{tab === "library" ? t.libraryTitle : t.catalog}</h2>
              {tab === "discover" && (
                <div className="filters">
                  {(["all", "online", "offline"] as const).map((f) => (
                    <button
                      key={f}
                      aria-pressed={f === filter}
                      onClick={() => setFilter(f)}
                    >
                      {t[f]}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {list.length ? (
              <div className="rows">{list.map(row)}</div>
            ) : (
              <div className="empty">
                <LibraryBig />
                <h3>{search || tab === "discover" ? t.nothing : t.emptyLib}</h3>
                {!search && tab === "library" && <p>{t.emptyHint}</p>}
                <button onClick={() => navigate("discover")}>
                  {t.back}
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </section>
        ) : null}
        {(tab!=="discover" || filter!=="online") && <PackagePanel tab={tab} lang={lang} search={search}/>}
        {tab==="discover" && filter!=="offline" && <AiShelf lang={lang} search={search} onSelect={game=>{
          setAiGames(old=>[...old.filter(x=>x.id!==game.id),game]); notify("");setDetail(game);
        }}/>}
      </main>
      <dialog
        ref={dialog}
        onCancel={() => setDetail(null)}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <>
            <div className="cover">
              <Art game={detail} />
              <button
                autoFocus
                className="close"
                aria-label={t.close}
                onClick={() => setDetail(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="detail-body">
              <small>
                {metadata(detail, lang).publisher} / {genre(detail)}
              </small>
              <h2>{detail.title}</h2>
              <p>{desc(detail)}</p>
              <p className="mode">
                <Monitor size={16} />
                {mode(detail) === "online" ? t.net : ready ? t.ready : t.included}
              </p>
              {mode(detail) === "offline" && !ready && (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={icon}
                    onChange={(e) => setIcon(e.target.checked)}
                  />
                  {t.createAfter}
                </label>
              )}
              {message && <p role="status">{message}</p>}
              <div className="actions">
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() =>
                    mode(detail) === "offline" && !ready ? install() : start(detail)
                  }
                >
                  {mode(detail) === "offline" && !ready ? (
                    <Download size={16} />
                  ) : (
                    <Gamepad2 size={16} />
                  )}{" "}
                  {action(detail)}
                </button>
                {mode(detail) === "online" && (
                  <button disabled={busy} onClick={() => saveGame(detail, !saved.includes(detail.id))}>
                    <LibraryBig size={15} />{saved.includes(detail.id) ? t.removeGame : t.saveGame}
                  </button>
                )}
                {(mode(detail) === "online" || ready) && (
                  <button disabled={busy} onClick={() => shortcut(detail)}>
                    <Monitor size={15} />
                    {t.shortcut}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </dialog>
      {message && !detail && (
        <div className="toast" role="status">
          <Check size={16} />
          {message}
          <button aria-label={t.close} onClick={() => notify("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
