import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, Check, Ellipsis, Gamepad2, HardDrive, Play, Monitor, Trash2, X } from "lucide-react";
import { matchesGame, searchKey } from "../../web/src/lib/game-search";
import { offlineGames } from "../../web/src/lib/offline-ai";
import { packageWords, size, type Release, type Snapshot } from "./package-ui";
import type { Lang } from "./strings";
import "./package-catalog.css";

import { LibraryLayout, type SavedLibrary } from "./library-layout";
import { offlineMetadata as metadata, packageCover } from "./launcher-shelves";
type RunAction = (release: Release, action: string) => Promise<boolean>;
type Sort = "catalog" | "name" | "size";

function GameDetails({ release, installed, latest, canUpdate, lang, message, busy, run, close }: {
  release: Release; installed?: Release; latest: Release; canUpdate: boolean; lang: Lang;
  message: string; busy: boolean; run: RunAction; close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [confirm, setConfirm] = useState(false);
  const t = packageWords[lang];
  const game = metadata.get(release.gameId);
  const save = lang === "vi" ? game?.saveVi : game?.saveEn;
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  async function apply(item: Release, action: string) {
    if (await run(item, action)) close();
  }
  return <dialog className="package-detail" ref={ref} aria-labelledby="package-detail-title"
    onCancel={event => { event.preventDefault(); close(); }}>
    <div className="package-detail-head">
      <h2 id="package-detail-title">{release.title}</h2>
      <button autoFocus aria-label={t.close} onClick={close}><X size={18} aria-hidden/></button>
    </div>
    <div className="package-detail-meta"><HardDrive size={15} aria-hidden/>{size(release.bytes)}
      {game?.genres.length ? <span>{game.genres.join(" · ")}</span> : null}
    </div>
    {game?.[lang] && <p>{game[lang]}</p>}
    {save && <div className="package-save"><strong>{t.save}</strong><p>{save}</p></div>}
    {message && <p role="status">{message}</p>}
    {installed && <div className="package-detail-actions">
      {confirm ? <>
        <strong className="package-confirm-prompt">{t.removePrompt}</strong>
        <button className="package-action" disabled={busy} onClick={() => setConfirm(false)}>{t.cancel}</button>
        <button className="package-action danger" disabled={busy} onClick={() => void apply(installed, "uninstall")}>
          <Trash2 size={15} aria-hidden/>{t.confirm}
        </button>
      </> : <>
        {canUpdate && <button className="package-action" disabled={busy} onClick={() => void apply(latest, "install")}>
          <ArrowUpFromLine size={15} aria-hidden/>{t.update}
        </button>}
        <button className="package-action" disabled={busy} onClick={() => void apply(installed, "shortcut")}>
          <Monitor size={15} aria-hidden/>{t.icon}
        </button>
        <button className="package-action" disabled={busy} onClick={() => setConfirm(true)}>
          <Trash2 size={15} aria-hidden/>{t.remove}
        </button>
      </>}
    </div>}
  </dialog>;
}

export function PackageCatalog({ saved, tab, lang, search, items, snapshot, loaded, busy, message,
  remoteError, icon, setIcon, run, installListed, retry, loadMore }: {
  saved?: SavedLibrary; tab: "discover" | "library"; lang: Lang; search: string; items: Release[]; snapshot: Snapshot;
  loaded: boolean; busy: boolean; message: string; remoteError: string; icon: boolean;
  setIcon: (value: boolean) => void; run: RunAction; installListed: (games: Release[]) => Promise<void>;
  retry: () => void; loadMore?: () => void;
}) {
  const t = packageWords[lang];
  const [sort, setSort] = useState<Sort>("catalog");
  const [selected, setSelected] = useState<Release | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const label = (code: string) => (t as Record<string, string>)[code] ?? t.failed;
  const catalog = new Map<string, Release>(offlineGames.map(game => [game.gameId, game]));
  for (const item of items) if (!catalog.has(item.gameId)) catalog.set(item.gameId, item);
  const installed = new Map(snapshot.installed.map(item => [item.gameId, item]));
  const active = new Map(snapshot.jobs.filter(job => !["done", "error"].includes(job.status))
    .map(job => [job.manifest.gameId, job]));
  const tokens = searchKey(search).split(" ").filter(Boolean);
  const releases = tab === "library" ? snapshot.installed : Array.from(catalog.values());
  const visible = releases.filter(item => {
    const game = metadata.get(item.gameId);
    return matchesGame(tokens, item.title, ...(game ? [game.vi, game.en, ...game.genres] : []));
  });
  if (sort === "name") visible.sort((a,b) => a.title.localeCompare(b.title, lang, { numeric: true }));
  if (sort === "size") visible.sort((a,b) => a.bytes - b.bytes);
  const needsInstall = (item: Release) => !active.has(item.gameId) && installed.get(item.gameId)?.releaseId !== item.releaseId;
  const installable = visible.filter(needsInstall);
  const bulk = installable.filter(item => metadata.has(item.gameId));
  const selectedLatest = selected && (catalog.get(selected.gameId) ?? selected);
  function open(item: Release, source: HTMLButtonElement) {
    opener.current = source;
    setSelected(item);
  }
  function close() {
    setSelected(null);
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : heading.current)?.focus({ preventScroll: true }));
  }

  const catalogView = <section id="offline-packages" className="catalog package-catalog" tabIndex={-1} aria-labelledby="package-heading">
    <div className="package-heading">
      <div className="package-heading-text">
        <h2 id="package-heading" tabIndex={-1} ref={heading}>{tab === "library" ? t.installed : t.title}</h2>
        {loaded && <span className="package-count">{visible.length} {lang === "en" && visible.length === 1 ? "game" : t.gameCount}</span>}
      </div>
      {visible.length > 1 && <label className="package-sort">{t.sort}
        <select value={sort} onChange={event => setSort(event.target.value as Sort)}>
          <option value="catalog">{t.defaultSort}</option>
          <option value="name">A – Z</option>
          <option value="size">{t.bySize}</option>
        </select>
      </label>}
    </div>
    {tab === "discover" && loaded && installable.length > 0 && <div className="package-install-tools">
      <label><input type="checkbox" checked={icon} onChange={e => setIcon(e.target.checked)}/>{t.after}</label>
      {bulk.length > 1 && <button className="package-action" disabled={busy} onClick={() => void installListed(bulk)}>
        <ArrowDownToLine size={15} aria-hidden/>{t.installAll} ({bulk.length} · {size(bulk.reduce((n,g) => n + g.bytes, 0))})
      </button>}
    </div>}
    {message && !selected && <p className="package-notice" role="status">{label(message)}</p>}
    <div className="package-grid">
      {visible.map(item => {
        const game = metadata.get(item.gameId);
        const local = installed.get(item.gameId);
        const job = active.get(item.gameId);
        const cover = packageCover(item.gameId);
        const state = job ? label(job.status) : local ? t.done : null;
        return <article key={item.gameId} className="offline-package package-card">
          <div className="package-cover">
            {cover ? <img src={cover} alt="" width={640} height={360} loading="lazy" decoding="async"/>
              : <Gamepad2 className="package-placeholder" size={42} aria-hidden/>}
            {state && <span className="package-badge">{job ? <ArrowDownToLine size={12} aria-hidden/> : <Check size={12} aria-hidden/>}{state}</span>}
          </div>
          <div className="package-card-body">
            <h3>{item.title}</h3>
            <div className="package-meta">
              <span>{game ? game.genres[0] || t.kind : item.versionLabel || t.package}</span>
              <span className="package-file-size"><HardDrive size={13} aria-hidden/>{size(item.bytes)}</span>
            </div>
            <div className="package-card-actions">
              <button className="package-play" disabled={busy || !loaded || (!local && !!job)}
                onClick={() => void run(local ?? item, local ? "play" : "install")}>
                {local ? <Play size={15} fill="currentColor" aria-hidden/> : <ArrowDownToLine size={16} aria-hidden/>}
                {local ? t.play : job ? label(job.status) : t.install}
              </button>
              <button className="package-options" aria-label={t.details + " · " + item.title} aria-haspopup="dialog"
                title={t.details} onClick={e => open(item, e.currentTarget)}><Ellipsis size={19} aria-hidden/></button>
            </div>
          </div>
        </article>;
      })}
    </div>
    {!visible.length && <p className="package-notice" role="status">
      {!loaded && !message ? t.loading : search.trim() ? t.noMatches : tab === "library" ? t.emptyLibrary : t.empty}
    </p>}
    {remoteError && tab === "discover" && <p className="package-notice" role="status">{t.online} · {label(remoteError)}
      <button onClick={retry}>{t.retry}</button></p>}
    {loadMore && tab === "discover" && <button className="more-results" onClick={loadMore}>{t.more}</button>}
    {selected && selectedLatest && <GameDetails release={selected} installed={installed.get(selected.gameId)}
      latest={selectedLatest} canUpdate={needsInstall(selectedLatest)} lang={lang} busy={busy}
      message={message ? label(message) : ""} run={run} close={close}/>}
  </section>;
  if (tab === "library" && (releases.length > 0 || saved?.games.length)) return (
    <LibraryLayout lang={lang} search={search} releases={releases} saved={saved} busy={busy}
      play={item => void run(item,"play")} details={open}>{catalogView}</LibraryLayout>
  );
  return catalogView;
}
