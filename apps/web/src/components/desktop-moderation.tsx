"use client";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { ReleasePage } from "@/lib/drive-upload";
import type { Locale } from "@/lib/i18n";

const copy = {
  vi: {
    title: "Phân phối lên GAVIX Launcher",
    release: "Bản HTML5 đã phát hành",
    select: "Chọn bản phát hành",
    tested: "Tôi đã chơi thử bản này khi ngắt mạng",
    approve: "Cho phép cài offline",
    revoke: "Thu hồi bản tải",
    confirm: "Thu hồi bản tải này khỏi launcher?",
    queued: "Đã đưa bản phát hành vào hàng đợi phân phối.",
    withdrawn: "Đã ngừng cấp liên kết tải mới.",
    error: "Không thể cập nhật phân phối.",
    disabled: "Kho phân phối chưa được cấu hình.",
    ineligible: "Bản đã được duyệt, đã thay đổi hoặc không đủ điều kiện.",
    next: "Trang sau",
    prev: "Trang trước",
    retry: "Thử lại",
  },
  en: {
    title: "GAVIX Launcher distribution",
    release: "Published HTML5 release",
    select: "Select a release",
    tested: "I played this release with the network disconnected",
    approve: "Allow offline installation",
    revoke: "Withdraw download",
    confirm: "Withdraw this download from the launcher?",
    queued: "Release queued for distribution.",
    withdrawn: "New download tickets have been disabled.",
    error: "Could not update distribution.",
    disabled: "Distribution storage is not configured.",
    ineligible: "Release already approved, superseded or ineligible.",
    next: "Next page",
    prev: "Previous page",
    retry: "Retry",
  },
};
export function DesktopModeration({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [page, setPage] = useState(0),
    [reload, setReload] = useState(0);
  const [data, setData] = useState<ReleasePage>();
  const [id, setId] = useState(""),
    [tested, setTested] = useState(false);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const selected = data?.items.find((r) => r.id === id);
  useEffect(() => {
    const controller = new AbortController();
    api<ReleasePage>(`/games?type=browser&page=${page}`, {
      signal: controller.signal,
    })
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setMessage(t.error);
      });
    return () => controller.abort();
  }, [page, reload, t]);
  function switchPage(value: number) {
    setId("");
    setTested(false);
    setData(undefined);
    setMessage("");
    setPage(value);
  }
  async function submit(approve: boolean) {
    if (
      !selected ||
      busy ||
      (approve && !tested) ||
      (!approve && !window.confirm(t.confirm))
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      await api(
        `/admin/game-builds/${selected.id}/desktop`,
        approve
          ? {
              method: "POST",
              body: JSON.stringify({
                testedOffline: tested,
                entryPoint: selected.entryPoint ?? "index.html",
              }),
            }
          : { method: "DELETE" },
      );
      setMessage(approve ? t.queued : t.withdrawn);
      setTested(false);
    } catch (e) {
      setMessage(
        e instanceof ApiError && e.code === "DESKTOP_STORAGE_DISABLED"
          ? t.disabled
          : e instanceof ApiError && e.code === "DESKTOP_NOT_ELIGIBLE"
            ? t.ineligible
            : t.error,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <h2>{t.title}</h2>
      <fieldset disabled={busy}>
        <label>
          {t.release}
          <select
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setTested(false);
              setMessage("");
            }}
          >
            <option value="">{t.select}</option>
            {data?.items.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} · {r.versionLabel}
              </option>
            ))}
          </select>
        </label>
        {selected && (
          <>
            <p>
              {selected.fileName} · {(selected.bytes / 1048576).toFixed(1)} MiB
              · {selected.entryPoint ?? "index.html"}
            </p>
            <label>
              <input
                type="checkbox"
                checked={tested}
                onChange={(e) => setTested(e.target.checked)}
              />{" "}
              {t.tested}
            </label>
          </>
        )}
        <div className="form-actions">
          <button
            className="button primary"
            disabled={!selected || !tested}
            onClick={() => submit(true)}
          >
            {t.approve}
          </button>
          <button
            className="button secondary"
            disabled={!selected}
            onClick={() => submit(false)}
          >
            {t.revoke}
          </button>
        </div>
        {(page > 0 || data?.hasMore) && (
          <div className="form-actions">
            <button disabled={!page} onClick={() => switchPage(page - 1)}>
              {t.prev}
            </button>
            <button
              disabled={!data?.hasMore}
              onClick={() => switchPage(page + 1)}
            >
              {t.next}
            </button>
          </div>
        )}
      </fieldset>
      <p role="status">{message}</p>
      {!data && message && (
        <button
          onClick={() => {
            setMessage("");
            setReload((v) => v + 1);
          }}
        >
          {t.retry}
        </button>
      )}
    </section>
  );
}
