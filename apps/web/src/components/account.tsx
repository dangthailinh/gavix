"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Globe2,
  Library,
  LockKeyhole,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { GithubIcon as Github } from "./github-icon";
import {
  api,
  ApiError,
  type Account as AccountData,
  type Connection,
} from "@/lib/api";
import { words, type Locale } from "@/lib/i18n";
import { useAuth } from "./auth-provider";
import { EmailSecurity } from "./account/email-security";

export function AccountGate({
  locale,
  children,
}: {
  locale: Locale;
  children: (user: AccountData) => React.ReactNode;
}) {
  const t = words(locale);
  const { session, loading, error, reload } = useAuth();
  if (loading)
    return (
      <div className="page-loading" role="status">
        <span className="loader" />
        {t.loading}
      </div>
    );
  if (error)
    return (
      <section className="center-state">
        <ShieldCheck />
        <h1>{t.unavailable}</h1>
        <button className="button secondary" onClick={() => void reload()}>
          {t.retry}
        </button>
      </section>
    );
  if (!session?.user)
    return (
      <section className="center-state">
        <div className="state-emblem">
          <LockKeyhole />
        </div>
        <span className="eyebrow">YOUR GAVIX</span>
        <h1>{t.authRequired}</h1>
        <p>{t.authRequiredText}</p>
        <Link href={`/${locale}/login`} className="button primary">
          {t.login}
          <ArrowRight size={16} />
        </Link>
      </section>
    );
  return children(session.user);
}
export function AccountPage({ locale }: { locale: Locale }) {
  return (
    <AccountGate locale={locale}>
      {(user) => <AccountSettings key={user.id} locale={locale} user={user} />}
    </AccountGate>
  );
}

function AccountSettings({
  locale,
  user,
}: {
  locale: Locale;
  user: AccountData;
}) {
  const t = words(locale);
  const { reload, updateAccount } = useAuth();
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(user);
  const [connections, setConnections] = useState<Connection[] | null>(null);
  const [connectionError, setConnectionError] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  async function loadConnections() {
    setConnectionError(false);
    try {
      setConnections(await api<Connection[]>("/me/connections"));
    } catch {
      setConnectionError(true);
    }
  }
  useEffect(() => {
    let active = true;
    api<Connection[]>("/me/connections")
      .then((value) => {
        if (active) setConnections(value);
      })
      .catch(() => {
        if (active) setConnectionError(true);
      });
    return () => {
      active = false;
    };
  }, []);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSuccess(false);
    try {
      const updated = await api<AccountData>("/me", {
        method: "PATCH",
        headers: { "If-Match": `"${profile.version}"` },
        body: JSON.stringify({
          handle: profile.handle,
          displayName: profile.displayName,
          bio: profile.bio,
          locale: profile.locale,
        }),
      });
      setProfile(updated);
      updateAccount(updated);
      setMessage(t.saved);
      setSuccess(true);
    } catch (error) {
      setMessage(
        error instanceof ApiError && error.code === "PROFILE_VERSION_CONFLICT"
          ? t.conflict
          : error instanceof ApiError && error.code === "HANDLE_TAKEN"
            ? t.handleTaken
            : t.saveError,
      );
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    setMessage("");
    try {
      await api("/auth/session", { method: "DELETE" });
      await reload();
    } catch {
      setMessage(t.unavailable);
      setBusy(false);
    }
  }
  return (
    <div className="account-page content-width">
      <div className="page-heading">
        <span className="eyebrow">YOUR GAVIX</span>
        <h1>{t.account}</h1>
        <p>{t.accountSubtitle}</p>
      </div>
      <div className="account-layout">
        <aside className="account-aside">
          <div className="avatar">
            {profile.displayName.slice(0, 1).toUpperCase()}
          </div>
          <h2>{profile.displayName}</h2>
          <p>@{profile.handle}</p>
          <nav aria-label={t.account}>
            {(
              [
                { id: "profile", icon: UserRound },
                { id: "connections", icon: Globe2 },
                { id: "security", icon: ShieldCheck },
              ] as const
            ).map((item) => (
              <button
                aria-current={tab === item.id ? "page" : undefined}
                className={tab === item.id ? "active" : ""}
                onClick={() => {
                  setTab(item.id);
                  setMessage("");
                }}
                key={item.id}
              >
                <item.icon size={18} />
                {t[item.id]}
              </button>
            ))}
          </nav>
        </aside>
        <section className="settings-panel">
          <h2>{t[tab as "profile" | "connections" | "security"]}</h2>
          {message && (
            <div
              className={`notice ${success ? "success" : "error"}`}
              role="status"
            >
              {message}
            </div>
          )}
          {tab === "profile" && (
            <form className="profile-form" onSubmit={save}>
              <div className="form-row">
                <label>
                  {t.displayName}
                  <input
                    required
                    maxLength={80}
                    value={profile.displayName}
                    onChange={(e) =>
                      setProfile({ ...profile, displayName: e.target.value })
                    }
                  />
                </label>
                <label>
                  {t.handle}
                  <input
                    required
                    minLength={3}
                    maxLength={32}
                    pattern="[a-z0-9_]{3,32}"
                    value={profile.handle}
                    onChange={(e) =>
                      setProfile({ ...profile, handle: e.target.value })
                    }
                  />
                  <small>{t.handleHelp}</small>
                </label>
              </div>
              <label>
                {t.bio}
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile({ ...profile, bio: e.target.value })
                  }
                />
                <small className="counter">{profile.bio.length}/1000</small>
              </label>
              <label>
                {t.language}
                <select
                  value={profile.locale}
                  onChange={(e) =>
                    setProfile({ ...profile, locale: e.target.value as Locale })
                  }
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                </select>
              </label>
              <div className="form-actions">
                <span className="muted">
                  {t.joined}{" "}
                  {new Intl.DateTimeFormat(
                    locale === "vi" ? "vi-VN" : "en-GB",
                  ).format(new Date(profile.createdAt))}
                </span>
                <button className="button primary" disabled={busy}>
                  {busy ? t.loading : t.save}
                </button>
              </div>
            </form>
          )}
          {tab === "connections" && (
            <>
              <p className="muted">{t.connectionsHelp}</p>
              {connectionError ? (
                <div className="notice error">
                  {t.unavailable}
                  <button onClick={() => void loadConnections()}>
                    {t.retry}
                  </button>
                </div>
              ) : !connections ? (
                <p role="status">{t.loading}</p>
              ) : (
                ["google", "github"].map((provider) => {
                  const connected = connections.some(
                    (c) => c.provider === provider,
                  );
                  return (
                    <div className="connection-row" key={provider}>
                      {provider === "github" ? <Github /> : <Globe2 />}
                      <strong>
                        {provider === "github" ? "GitHub" : "Google"}
                      </strong>
                      <span
                        className={connected ? "connection-active" : "muted"}
                      >
                        {connected && <Check size={15} />}
                        {connected ? t.connected : t.notConnected}
                      </span>
                    </div>
                  );
                })
              )}
            </>
          )}
          {tab === "security" && (
            <div className="security-content">
              <ShieldCheck size={36} />
              <EmailSecurity locale={locale} user={user} />
              <p>{t.securityText}</p>
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => void logout()}
              >
                <LogOut size={16} />
                {t.logout}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
export function LibraryPage({ locale }: { locale: Locale }) {
  const t = words(locale);
  return (
    <AccountGate locale={locale}>
      {() => (
        <section className="center-state">
          <div className="state-emblem">
            <Library />
          </div>
          <span className="eyebrow">{t.libraryTitle}</span>
          <h1>{t.libraryEmpty}</h1>
          <p>{t.libraryText}</p>
          <Link className="button primary" href={`/${locale}`}>
            {t.store}
            <ArrowRight size={16} />
          </Link>
        </section>
      )}
    </AccountGate>
  );
}
