import { useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";
import { LauncherUpdate } from "./launcher-update";
import { command } from "./native";
import type { Lang } from "./strings";
type Account = { displayName: string; roles: string[] };
const labels = {
  vi: {
    login: "Đăng nhập",
    title: "Tài khoản GAVIX",
    browser: "Đăng nhập qua trình duyệt",
    cancel: "Hủy đăng nhập",
    waiting: "Đang chờ xác nhận trong trình duyệt…",
    logout: "Đăng xuất",
    studio: "Creator Studio",
    failed: "Chưa kết nối được với GAVIX.",
    gateway:
      "Máy chủ đang yêu cầu quyền truy cập. Thư viện trên máy vẫn dùng được.",
    localLogout: "Đã xóa phiên trên máy. Máy chủ sẽ tự hết hạn phiên còn lại.",
    close: "Đóng",
  },
  en: {
    login: "Sign in",
    title: "GAVIX account",
    browser: "Sign in with browser",
    cancel: "Cancel sign-in",
    waiting: "Waiting for browser confirmation…",
    logout: "Sign out",
    studio: "Creator Studio",
    failed: "Could not connect to GAVIX.",
    gateway:
      "The server requires access approval. Your local library is available.",
    localLogout: "Signed out on this PC. The server session will expire.",
    close: "Close",
  },
};
export function AccountMenu({ lang }: { lang: Lang }) {
  const t = labels[lang],
    dialog = useRef<HTMLDialogElement>(null);
  const [user, setUser] = useState<Account | null>(null),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    command<Account | null>("account_action", { action: "status", lang })
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lang]);
  useEffect(() => {
    const open = () => dialog.current?.showModal();
    window.addEventListener("gavix:request-login", open);
    return () => window.removeEventListener("gavix:request-login", open);
  }, []);
  async function act(action: string) {
    setMessage("");
    setBusy(true);
    try {
      const u = await command<Account | null>("account_action", {
        action,
        lang,
      });
      setUser(u);
      if (action === "login")
        window.dispatchEvent(new Event("gavix:desktop-login"));
      if (action === "login" || action === "studio") dialog.current?.close();
    } catch (e) {
      const code = String(e);
      if (code === "localLogout") setUser(null);
      setMessage(
        code === "gateway"
          ? t.gateway
          : code === "localLogout"
            ? t.localLogout
            : code === "cancelled"
              ? ""
              : t.failed,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="account-trigger"
        onClick={() => dialog.current?.showModal()}
      >
        <UserRound size={16} />
        {user?.displayName ?? t.login}
      </button>
      <dialog ref={dialog} className="account-dialog" onClose={()=>{
        window.dispatchEvent(new Event("gavix:desktop-dialog-closed"));
        if (busy && !user) void command("account_action",{action:"cancel",lang}).catch(()=>{});
      }}>
        <h2>{user?.displayName ?? t.title}</h2>
        {busy && <p role="status">{t.waiting}</p>}
        {message && <p role="status">{message}</p>}
        <div className="actions">
          {user ? (
            <>
              {user.roles.some((r) => r === "ADMIN" || r === "CREATOR") && (
                <button disabled={busy} onClick={() => act("studio")}>
                  {t.studio}
                </button>
              )}
              <button disabled={busy} onClick={() => act("logout")}>
                {t.logout}
              </button>
            </>
          ) : busy ? (
            <button
              onClick={() =>
                command("account_action", { action: "cancel", lang }).catch(
                  () => {},
                )
              }
            >
              {t.cancel}
            </button>
          ) : (
            <button className="primary" onClick={() => act("login")}>
              {t.browser}
            </button>
          )}
          <button onClick={() => dialog.current?.close()}>{t.close}</button>
        </div>
        <LauncherUpdate lang={lang} />
      </dialog>
    </>
  );
}
