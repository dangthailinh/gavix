import { useEffect, useState } from "react";
import { command } from "./native";
import type { Lang } from "./strings";
export function LauncherUpdate({ lang }: { lang: Lang }) {
  const vi = lang === "vi";
  const [current, setCurrent] = useState<string | null>(null),
    [next, setNext] = useState<string | null>(null);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    command<string | null>("launcher_update", {
      action: "available",
      version: "",
    })
      .then((value) => {
        if (active) setCurrent(value);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  if (!current) return null;
  async function update() {
    setBusy(true);
    setMessage("");
    try {
      const result = await command<string | null>("launcher_update", {
        action: next ? "install" : "check",
        version: next ?? "",
      });
      if (!next) {
        setNext(result);
        if (!result)
          setMessage(
            vi
              ? "Launcher đang ở phiên bản mới nhất."
              : "Launcher is up to date.",
          );
      }
    } catch (e) {
      setNext(null);
      setMessage(
        String(e) === "busy"
          ? vi
            ? "Đóng game và đợi tải xong rồi cập nhật."
            : "Close games and finish downloads first."
          : vi
            ? "Cập nhật chưa thành công."
            : "Update failed.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <button disabled={busy} onClick={update}>
        {next
          ? (vi ? "Cài bản " : "Install ") + next
          : vi
            ? "Kiểm tra cập nhật"
            : "Check for updates"}
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
