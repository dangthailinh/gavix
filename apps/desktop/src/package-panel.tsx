import { useCallback, useEffect, useRef, useState } from "react";
import { command } from "./native";
import type { SavedLibrary } from "./library-layout";
import { rememberPlay } from "./launcher-shelves";
import { PackageCatalog } from "./package-catalog";
import { packageWords, size, type Release, type Snapshot } from "./package-ui";
import type { Lang } from "./strings";

export function PackagePanel({
  tab,
  lang,
  search, saved,
}: {
  saved?: SavedLibrary;
  tab: "discover" | "downloads" | "library";
  lang: Lang;
  search: string;
}) {
  const t = packageWords[lang],
    label = (key: string) => (t as Record<string, string>)[key] ?? t.failed;
  const [snapshot, snap] = useState<Snapshot>({ jobs: [], installed: [] }),
    [loaded, setLoaded] = useState(false),
    [items, catalog] = useState<Release[]>([]),
    [more, setMore] = useState(false),
    [page, setPage] = useState(0),
    [version, reload] = useState(0);
  const [remoteError, setRemoteError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [icon, setIcon] = useState(true);
  const pending = useRef<Release | null>(null);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const next = await command<Snapshot>("package_snapshot");
        if (active) {
          snap(next);
          setLoaded(true);
        }
      } catch {
        if (active) setMessage("failed");
      }
      if (active) timer = setTimeout(poll, tab === "downloads" ? 650 : 2500);
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [tab, version]);
  useEffect(() => {
    if (tab === "downloads") return;
    let active = true;
    setRemoteError("");
    command<{ items: Release[]; hasMore: boolean }>("package_catalog", { page })
      .then((result) => {
        if (active) {
          catalog((old) =>
            Array.from(
              new Map(
                [...(page ? old : []), ...result.items].map((m) => [
                  m.gameId,
                  m,
                ]),
              ).values(),
            ),
          );
          setMore(result.hasMore);
        }
      })
      .catch((e) => {
        if (active) setRemoteError(String(e));
      });
    return () => {
      active = false;
    };
  }, [tab, page, version]);
  const run = useCallback(
    async (m: Release, action: string) => {
      setBusy(true);
      setMessage("");
      try {
        if (action === "play" || action === "shortcut")
          await command(action === "play" ? "launch_game" : "create_shortcut", {
            id: m.gameId,
            lang,
          });
        else
          await command("package_action", {
            id: action === "install" ? m.releaseId : m.gameId,
            action,
            icon,
          });
        if (action === "play") rememberPlay(m.gameId);
        reload((n) => n + 1);
        if (action === "shortcut") setMessage("created");
        return true;
      } catch (e) {
        const code = String(e);
        setMessage(code);
        if (code === "expired" && action === "install") {
          pending.current = m;
          window.dispatchEvent(new Event("gavix:request-login"));
        }
        return false;
      } finally {
        setBusy(false);
      }
    },
    [icon, lang],
  );
  useEffect(() => {
    function restored() {
      const m = pending.current;
      pending.current = null;
      if (m) void run(m, "install");
    }
    window.addEventListener("gavix:desktop-login", restored);
    const clearPending=()=>{pending.current=null};
    window.addEventListener("gavix:desktop-dialog-closed",clearPending);
    return () => {
      window.removeEventListener("gavix:desktop-login",restored);
      window.removeEventListener("gavix:desktop-dialog-closed",clearPending);
    };
  }, [run]);
  async function installListed(downloadable: Release[]) {
    setBusy(true);
    setMessage("");
    try {
      for (const game of downloadable) {
        try {
          await command("package_action", { action: "install", id: game.releaseId, icon: false });
        } catch (error) {
          if (String(error) !== "busy") throw error;
        }
      }
    } catch (error) {
      setMessage(String(error));
    } finally {
      reload(value => value + 1);
      setBusy(false);
    }
  }
  const button = (m: Release, act: string, title: string) => (
    <button disabled={busy} onClick={() => void run(m, act)}>
      {title}
    </button>
  );
  if (tab !== "downloads") {
    return (
      <PackageCatalog
        saved={saved} tab={tab} lang={lang} search={search} items={items} snapshot={snapshot} loaded={loaded}
        busy={busy} message={message} remoteError={remoteError} icon={icon} setIcon={setIcon}
        run={run} installListed={installListed} retry={() => reload(n => n + 1)}
        loadMore={more ? () => setPage(n => n + 1) : undefined}
      />
    );
  }
  return (
    <section className="catalog package-panel" id="offline-packages" tabIndex={-1}>
      {message && <p role="status">{label(message)}</p>}
          {!snapshot.jobs.length && <p>{t.noQueue}</p>}
          {snapshot.jobs.map((j) => (
            <article key={j.manifest.gameId}>
              <b>{j.manifest.title}</b>
              <p>
                {label(j.status)} · {size(j.done)} / {size(j.manifest.bytes)}
              </p>
              <progress value={j.done} max={j.manifest.bytes} />
              {j.error && <p>{label(j.error)}</p>}
              <div className="actions">
                {["downloading", "queued", "waiting"].includes(j.status) &&
                  button(j.manifest, "pause", t.pause)}
                {["paused", "error"].includes(j.status) &&
                  button(
                    j.manifest,
                    "resume",
                    j.status === "error" ? t.retry : t.resume,
                  )}
              </div>
            </article>
          ))}
    </section>
  );
}
