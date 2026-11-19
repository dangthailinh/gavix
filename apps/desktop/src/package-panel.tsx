import { offlineGames, offlineWords } from "../../web/src/lib/offline-ai";
import { matchesGame, searchKey } from "../../web/src/lib/game-search";
import { useCallback, useEffect, useRef, useState } from "react";
import { command } from "./native";
import type { Lang } from "./strings";
type Release = {
  gameId: string;
  releaseId: string;
  title: string;
  versionLabel: string;
  bytes: number;
  sha256: string;
  entryPoint: string;
  etag: string;
};
type Job = {
  manifest: Release;
  status: string;
  done: number;
  error: string | null;
};
type Snapshot = { jobs: Job[]; installed: Release[] };
const words = {
  vi: {
    online: "Gói cài offline",
    installed: "Game đã cài",
    empty: "Chưa có gói offline đã duyệt.",
    noQueue: "Hàng đợi đang trống.",
    install: "Cài game",
    installAll: "Cài các game đang hiển thị",
    update: "Cập nhật",
    play: "Chơi",
    icon: "Tạo shortcut",
    after: "Tạo shortcut khi cài từng game",
    remove: "Gỡ cài đặt",
    confirm: "Xác nhận gỡ",
    cancel: "Hủy",
    pause: "Tạm dừng",
    resume: "Tiếp tục",
    retry: "Thử lại",
    more: "Xem thêm",
    queued: "Đang chờ",
    waiting: "Chờ đóng game",
    downloading: "Đang tải",
    verifying: "Đang xác minh",
    installing: "Đang cài",
    paused: "Đã tạm dừng",
    done: "Đã cài",
    error: "Có lỗi",
    failed: "Không hoàn thành thao tác.",
    network: "Kết nối bị gián đoạn.",
    gateway: "Máy chủ đang yêu cầu quyền truy cập.",
    space: "Ổ đĩa không đủ chỗ.",
    checksum: "Tệp tải về sai mã SHA-256.",
    playing: "Đóng game trước khi gỡ.",
    expired: "Đăng nhập để tải game.",
    unavailable: "Bản phát hành chưa sẵn sàng hoặc đã bị thu hồi.",
    busy: "Game đang có tác vụ. Hoàn tất tác vụ trước khi gỡ.",
    shortcut: "Đã cài game. Hãy tạo lại shortcut trong Thư viện.",
    changed: "Bản phân phối đã thay đổi. Mở danh mục để chọn lại.",
  },
  en: {
    online: "Offline packages",
    installed: "Installed games",
    empty: "No approved offline packages.",
    noQueue: "Your queue is empty.",
    install: "Install",
    installAll: "Install listed games",
    update: "Update",
    play: "Play",
    icon: "Create shortcut",
    after: "Create shortcut for individual installs",
    remove: "Uninstall",
    confirm: "Confirm uninstall",
    cancel: "Cancel",
    pause: "Pause",
    resume: "Resume",
    retry: "Retry",
    more: "Load more",
    queued: "Queued",
    waiting: "Waiting for game to close",
    downloading: "Downloading",
    verifying: "Verifying",
    installing: "Installing",
    paused: "Paused",
    done: "Installed",
    error: "Error",
    failed: "Could not finish this action.",
    network: "Connection interrupted.",
    gateway: "The server requires access approval.",
    space: "Not enough disk space.",
    checksum: "The download did not match its SHA-256.",
    playing: "Close the game before uninstalling.",
    expired: "Sign in to download.",
    unavailable: "This release is unavailable or withdrawn.",
    busy: "Finish the current job first.",
    shortcut: "Installed. Recreate the shortcut from your library.",
    changed: "The distribution changed. Select the release again.",
  },
};
const size = (n: number) => (n / 1048576).toFixed(2) + " MiB";
export function PackagePanel({
  tab,
  lang,
  search,
}: {
  tab: "discover" | "downloads" | "library";
  lang: Lang;
  search: string;
}) {
  const t = words[lang],
    label = (key: string) => (t as Record<string, string>)[key] ?? t.failed;
  const [snapshot, snap] = useState<Snapshot>({ jobs: [], installed: [] }),
    [items, catalog] = useState<Release[]>([]),
    [more, setMore] = useState(false),
    [page, setPage] = useState(0),
    [version, reload] = useState(0);
  const [remoteError, setRemoteError] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [icon, setIcon] = useState(true),
    [remove, setRemove] = useState("");
  const pending = useRef<Release | null>(null);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const next = await command<Snapshot>("package_snapshot");
        if (active) snap(next);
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
        reload((n) => n + 1);
        setRemove("");
      } catch (e) {
        const code = String(e);
        setMessage(code);
        if (code === "expired" && action === "install") {
          pending.current = m;
          window.dispatchEvent(new Event("gavix:request-login"));
        }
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
  const tokens = searchKey(search).split(" ").filter(Boolean);
  const matches = (m: Release) => {
    const game = offlineGames.find(entry => entry.gameId === m.gameId);
    return matchesGame(tokens, m.title, ...(game ? [game.vi, game.en, ...game.genres] : []));
  };
  const releases = tab === "library" ? snapshot.installed : [...offlineGames, ...items];
  const list = releases.filter(matches);
  const downloadable = offlineGames.filter(game => matches(game) &&
    !snapshot.installed.some(item => item.releaseId === game.releaseId) &&
    !snapshot.jobs.some(job => job.manifest.gameId === game.gameId && !["done", "error"].includes(job.status)));
  async function installListed() {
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
  const title = tab === "library" ? t.installed : (lang === "vi" ? "Game tải về máy" : "Downloadable games");
  const covers = import.meta.glob<string>("../../web/public/offline-ai/*.webp", { eager: true, query: "?url", import: "default" });
  const button = (m: Release, act: string, title: string) => (
    <button disabled={busy} onClick={() => void run(m, act)}>
      {title}
    </button>
  );
  return (
    <section className="catalog package-panel" id="offline-packages" tabIndex={-1}>
      {tab !== "downloads" && (
        <h2>{title}</h2>
      )}
      {message && <p role="status">{label(message)}</p>}
      {tab === "downloads" ? (
        <>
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
        </>
      ) : (
        <>
          {tab === "discover" && list.length > 0 && (
            <label className="check">
              <input
                type="checkbox"
                checked={icon}
                onChange={(e) => setIcon(e.target.checked)}
              />
              {t.after}
            </label>
          )}
          {tab === "discover" && downloadable.length > 1 &&
            <button disabled={busy} onClick={() => void installListed()}>
              {t.installAll} ({downloadable.length} · {size(downloadable.reduce((sum, item) => sum + item.bytes, 0))})
            </button>}
          {list.map((m) => {
            const offline = offlineGames.find(game => game.gameId === m.gameId);
            const installed = snapshot.installed.find(
                (i) => i.gameId === m.gameId,
              ),
              latest = [...offlineGames, ...items].find((i) => i.gameId === m.gameId) ?? m;
            const job = snapshot.jobs.find(
              (j) =>
                j.manifest.gameId === m.gameId &&
                !["done", "error"].includes(j.status),
            );
            return (
              <article key={m.gameId} className={offline ? "offline-package" : undefined}>
                {offline && <img className="offline-cover" alt="" src={covers[`../../web/public/offline-ai/${offline.slug}.webp`]}/>}
                <strong>{m.title}</strong>
                <p>
                  {offline ? `Game AI · ${offlineWords[lang].local}` : m.versionLabel} · {size(m.bytes)}
                </p>
                {offline?.saveVi && <p>{lang === "vi" ? offline.saveVi : offline.saveEn}</p>}
                <div className="actions">
                  {installed && button(installed, "play", t.play)}
                  {job ? (
                    <span>{label(job.status)}</span>
                  ) : (
                    (!installed || installed.releaseId !== latest.releaseId) &&
                    button(latest, "install", installed ? t.update : t.install)
                  )}
                  {installed && button(installed, "shortcut", t.icon)}
                  {installed &&
                    (remove === m.gameId ? (
                      <>
                        {button(m, "uninstall", t.confirm)}
                        <button onClick={() => setRemove("")}>
                          {t.cancel}
                        </button>
                      </>
                    ) : (
                      <button onClick={() => setRemove(m.gameId)}>
                        {t.remove}
                      </button>
                    ))}
                </div>
              </article>
            );
          })}
          {!list.length && !remoteError && tab === "discover" && (
            <p>{t.empty}</p>
          )}
          {remoteError && tab === "discover" && (
            <p role="status">
              {t.online} · {label(remoteError)}{" "}
              <button onClick={() => reload((n) => n + 1)}>{t.retry}</button>
            </p>
          )}
          {more && (
            <button onClick={() => setPage((n) => n + 1)}>{t.more}</button>
          )}
        </>
      )}
    </section>
  );
}
