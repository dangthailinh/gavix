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
  HardDrive,
  LibraryBig,
  Monitor,
  Play,
  Search,
  X,
} from "lucide-react";
import { command } from "./native";
import { Art } from "./art";
import { words, type Lang } from "./strings";
import ids from "./ids.json";
import "./style.css";

type Kind = keyof typeof ids;
type Tab = "discover" | "library" | "downloads";
const games: Kind[] = ["online", "offline"];
const titles = { online: "Animal Jigsaw Puzzle", offline: "Circuit 15" };
const sources = { online: "Y8", offline: "GAVIX" };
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
    [featured, feature] = useState<Kind>("online");
  const [recent, setRecent] = useState<Kind | null>(
    () => games.find((g) => g === read("recent")) ?? null,
  );
  const [filter, setFilter] = useState<Kind | "all">("all"),
    [search, setSearch] = useState("");
  const [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [message, notify] = useState("");
  const [detail, setDetail] = useState<Kind | null>(null),
    [icon, setIcon] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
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
  const genre = (g: Kind) => (g === "online" ? t.animalGenre : t.circuitGenre);
  const desc = (g: Kind) => (g === "online" ? t.animalDesc : t.circuitDesc);
  const action = (g: Kind) =>
    g === "online" ? t.onlinePlay : ready ? t.play : t.install;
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
  async function shortcut(g: Kind) {
    try {
      await command("create_shortcut", { id: ids[g], lang });
      notify(t.created);
    } catch (e) {
      fail(e);
    }
  }
  async function start(g: Kind) {
    if (busy) return;
    if (g === "offline" && !ready) {
      setDetail(g);
      return;
    }
    setBusy(true);
    try {
      await command("launch_game", { id: ids[g], lang });
      setRecent(g);
      remember("recent", g);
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
      if (icon) await shortcut("offline");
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
  const list = games.filter(
    (g) =>
      (tab !== "library" || (g === "offline" && ready)) &&
      (filter === "all" || filter === g) &&
      (titles[g] + " " + genre(g))
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const row = (g: Kind) => (
    <button className="game-row" key={g} onClick={() => setDetail(g)}>
      <span className="thumb">
        <Art kind={g} />
      </span>
      <span>
        <b>{titles[g]}</b>
        <small>
          {genre(g)} · {g === "online" ? t.net : ready ? t.ready : t.offline}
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
            <article className={"feature " + featured}>
              <div className="hero-art" key={featured}>
                <Art kind={featured} />
              </div>
              <div className="scrim" />
              <div className="feature-copy">
                <div className="meta">
                  <span>{sources[featured]}</span> / {genre(featured)}
                </div>
                <h2>{titles[featured]}</h2>
                <p>{desc(featured)}</p>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={() => start(featured)}
                >
                  {featured === "offline" && !ready ? (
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
              {games.map((g) => (
                <button
                  type="button"
                  key={g}
                  className={"pick " + (g === featured ? "selected" : "")}
                  aria-pressed={g === featured}
                  onClick={() => feature(g)}
                >
                  <span className="thumb">
                    <Art kind={g} />
                  </span>
                  <span>
                    <b>{titles[g]}</b>
                    <small>
                      {g === "online" ? t.online : t.offline} · {genre(g)}
                    </small>
                  </span>
                </button>
              ))}
              {recent && (
                <div className="resume">
                  <small>{t.recent}</small>
                  <button onClick={() => start(recent)}>
                    <Play size={15} />
                    {titles[recent]}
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
        ) : (
          <section className="empty">
            <HardDrive size={32} />
            <h2>{busy ? t.installing : t.queueEmpty}</h2>
            <p>{busy ? t.verifying : t.queueHint}</p>
            <button onClick={() => navigate("discover")}>
              {t.back}
              <ArrowRight size={15} />
            </button>
          </section>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={() => setDetail(null)}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <>
            <div className="cover">
              <Art kind={detail} />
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
                {sources[detail]} / {genre(detail)}
              </small>
              <h2>{titles[detail]}</h2>
              <p>{desc(detail)}</p>
              <p className="mode">
                <Monitor size={16} />
                {detail === "online" ? t.net : ready ? t.ready : t.included}
              </p>
              {detail === "offline" && !ready && (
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
                    detail === "offline" && !ready ? install() : start(detail)
                  }
                >
                  {detail === "offline" && !ready ? (
                    <Download size={16} />
                  ) : (
                    <Gamepad2 size={16} />
                  )}{" "}
                  {busy ? t.installing : action(detail)}
                </button>
                {(detail === "online" || ready) && (
                  <button onClick={() => shortcut(detail)}>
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
