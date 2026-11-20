"use client";
import { useEffect, useState } from "react";
import { api, type Session } from "@/lib/api";
import type { Locale } from "@/lib/i18n";

const storageKey = "gavix-desktop-handoff";
function parse(raw: string) {
  const q = new URLSearchParams(raw);
  const port = Number(q.get("port")),
    state = q.get("state") ?? "",
    challenge = q.get("challenge") ?? "";
  const token = /^[A-Za-z0-9_-]{43}$/;
  return Number.isInteger(port) &&
    port >= 1024 &&
    port <= 65535 &&
    token.test(state) &&
    token.test(challenge)
    ? { port, state, challenge }
    : null;
}
const copy = {
  vi: {
    title: "Kết nối GAVIX Launcher",
    checking: "Đang kiểm tra tài khoản…",
    login: "Đăng nhập GAVIX",
    allow: "Kết nối với launcher",
    hint: "Chỉ xác nhận nếu anh vừa chọn Đăng nhập trong GAVIX Launcher trên máy này.",
    invalid: "Yêu cầu đã hết hạn. Mở launcher và chọn Đăng nhập lại.",
    error: "Chưa thể kết nối. Hãy thử lại.",
    retry: "Thử lại",
  },
  en: {
    title: "Connect GAVIX Launcher",
    checking: "Checking account…",
    login: "Sign in to GAVIX",
    allow: "Connect to launcher",
    hint: "Confirm only if you just selected Sign in in GAVIX Launcher on this computer.",
    invalid: "Request expired. Start sign-in again from the launcher.",
    error: "Could not connect. Please try again.",
    retry: "Retry",
  },
};
export function DesktopConnect({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [handoff, setHandoff] = useState<ReturnType<typeof parse>>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      const raw = location.hash.slice(1);
      if (raw) {
        sessionStorage.removeItem(storageKey);
        if (parse(raw))
          sessionStorage.setItem(
            storageKey,
            JSON.stringify({ raw, expires: Date.now() + 240000 }),
          );
        history.replaceState(null, "", location.pathname);
      }
      const item = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      const args = item?.expires > Date.now() ? parse(item.raw) : null;
      if (!args) throw new Error("invalid");
      const account = await api<Session>("/auth/session");
      return { args, account };
    }
    load()
      .then(({ args, account }) => {
        if (active) {
          setHandoff(args);
          setSession(account);
        }
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error && e.message === "invalid" ? t.invalid : t.error,
          );
      });
    return () => {
      active = false;
    };
  }, [t]);
  async function connect() {
    if (!handoff || busy) return;
    setBusy(true);
    setError("");
    try {
      const { code } = await api<{ code: string }>("/auth/desktop/grants", {
        method: "POST",
        body: JSON.stringify({
          challenge: handoff.challenge,
          state: handoff.state,
        }),
      });
      const url = new URL("http://127.0.0.1:" + handoff.port + "/callback");
      url.searchParams.set("code", code);
      url.searchParams.set("state", handoff.state);
      sessionStorage.removeItem(storageKey);
      location.assign(url.href);
    } catch {
      setError(t.error);
      setBusy(false);
    }
  }
  return (
    <main className="shell">
      <h1>{t.title}</h1>
      <p>{t.hint}</p>
      {session?.authenticated && (
        <>
          <p>{session.user?.displayName}</p>
          <button disabled={busy} onClick={connect}>
            {t.allow}
          </button>
        </>
      )}
      {session && !session.authenticated && (
        <a href={`/${locale}/login?returnTo=/${locale}/desktop-connect`}>
          {t.login}
        </a>
      )}
      {!session && !error && <p role="status">{t.checking}</p>}
      {error && (
        <p role="alert">
          {error}{" "}
          {error === t.error && !session && (
            <button onClick={() => location.reload()}>{t.retry}</button>
          )}
        </p>
      )}
    </main>
  );
}
