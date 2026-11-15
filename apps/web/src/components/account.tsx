"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { profileWords } from "@/lib/profile-i18n";
import { profileHref, type ProfileSettings } from "@/lib/profile";
import { useResource } from "@/lib/use-resource";
import { ProfileAvatar } from "./profile/profile-ui";
import {
  ArrowRight,
  Check,
  Globe2,
  LockKeyhole,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { GithubIcon as Github } from "./github-icon";
import {
  api,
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
  const path = usePathname();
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
        <Link href={`/${locale}/login?returnTo=${encodeURIComponent(path)}`} className="button primary">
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
  const { reload } = useAuth();
  const p = profileWords(locale);
  const images = useResource<ProfileSettings>("/me/profile-settings", user.id);
  const [tab, setTab] = useState("profile");
  const profile = user;
  const [connections, setConnections] = useState<Connection[] | null>(null);
  const [connectionError, setConnectionError] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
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
          <ProfileAvatar user={{ displayName: profile.displayName, avatarUrl: images.data?.avatarUrl ?? null }} large />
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
              className="notice error"
              role="status"
            >
              {message}
            </div>
          )}
          {tab === "profile" && (
            <div className="profile-account-links">
              <p className="muted">{p.privacyHelp}</p>
              <Link className="button primary" href={`/${locale}/profile/settings`}>{p.edit}<ArrowRight size={16} /></Link>
              <Link className="button secondary" href={profileHref(locale, user.id)}>{p.myProfile}</Link>
              <Link className="button secondary" href={`/${locale}/friends`}>{p.friends}</Link>
            </div>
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
