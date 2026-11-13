"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, Info, ShieldCheck, UserRound } from "lucide-react";
import { GithubIcon as Github } from "./github-icon";
import { api, type Provider } from "@/lib/api";
import { words, type Locale } from "@/lib/i18n";
import { Brand } from "./brand";
import { useAuth } from "./auth-provider";
import { PasswordForm, type PasswordMode } from "./account/password-form";
import { accountWords } from "@/lib/account-i18n";
import { accountDestination } from "@/lib/account-auth";

function GoogleIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4.2h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.5Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.6-2.3l-3.2-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 14.1a6 6 0 0 1 0-4.2V7.3H3.1a10 10 0 0 0 0 9.4l3.3-2.6Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.8c1.5 0 2.8.5 3.8 1.5l2.8-2.8A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.9 5.3l3.3 2.6C7.2 7.6 9.4 5.8 12 5.8Z"
      />
    </svg>
  );
}
export function Login({
  locale,
  mode = "login",
}: {
  locale: Locale;
  mode?: PasswordMode;
}) {
  const t = words(locale);
  const a = accountWords(locale);
  const query = useSearchParams();
  const router = useRouter();
  const { session } = useAuth();
  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  async function load() {
    setFailed(false);
    try {
      setProviders(await api<Provider[]>("/auth/providers"));
    } catch {
      setFailed(true);
    }
  }
  useEffect(() => {
    let active = true;
    api<Provider[]>("/auth/providers")
      .then((value) => {
        if (active) setProviders(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (session?.authenticated && mode !== "forgot")
      router.replace(accountDestination(locale, query.get("returnTo")));
  }, [session, router, locale, mode, query]);
  async function signIn(provider: string) {
    setBusy(provider);
    setMessage("");
    try {
      const result = await api<{ authorizationUrl: string }>(
        `/auth/oauth/${provider}`,
        {
          method: "POST",
          body: JSON.stringify({ locale, returnTo: query.get("returnTo") }),
        },
      );
      window.location.assign(result.authorizationUrl);
    } catch {
      setMessage(t.loginFailed);
      setBusy(null);
    }
  }
  const enabled = providers?.some((p) => p.enabled);
  return (
    <div className="login-layout">
      <section className="login-story">
        <div className="login-story-grid" aria-hidden="true" />
        <Brand locale={locale} large />
        <span className="eyebrow">PLAY. CREATE. CONNECT.</span>
        <h1>{t.loginSubtitle}</h1>
        <p>{t.loginIntro}</p>
        <ul>
          {[t.loginFeature1, t.loginFeature2, t.loginFeature3].map((text) => (
            <li key={text}>
              <Check size={17} />
              {text}
            </li>
          ))}
        </ul>
        <span className="story-bottom">
          <span className="status-dot" />
          {t.early}
        </span>
      </section>
      <section className="login-form-panel">
        <div className="login-form">
          <div className="account-icon">
            <UserRound size={26} />
          </div>
          <h2>{a[mode]}</h2>
          <p className="muted">{mode === "forgot" ? a.forgotIntro : a.intro}</p>
          <PasswordForm locale={locale} mode={mode} />
          {(query.get("error") || message) && (
            <div className="notice error" role="alert">
              {message ||
                (query.get("error") === "account_unavailable"
                  ? t.accountUnavailable
                  : t.loginFailed)}
            </div>
          )}
          {mode !== "forgot" && (
            <>
              <div className="auth-divider">{a.or}</div>
              <div className="social-buttons">
                {(["google", "github"] as const).map((provider) => {
                  const available = providers?.find(
                    (p) => p.id === provider,
                  )?.enabled;
                  return (
                    <button
                      className={`social-button ${provider}`}
                      disabled={!available || !!busy}
                      onClick={() => void signIn(provider)}
                      key={provider}
                    >
                      {provider === "google" ? (
                        <GoogleIcon />
                      ) : (
                        <Github size={22} />
                      )}
                      <span>{busy === provider ? t.loading : t[provider]}</span>
                      {providers && !available && (
                        <small>{t.providerSoon}</small>
                      )}
                    </button>
                  );
                })}
              </div>
              {failed ? (
                <div className="notice error" role="alert">
                  {t.unavailable}
                  <button className="text-link" onClick={() => void load()}>
                    {t.retry}
                  </button>
                </div>
              ) : !providers ? (
                <p role="status">{t.loading}</p>
              ) : (
                !enabled && (
                  <div className="notice">
                    <Info size={18} />
                    <div>
                      <strong>{t.signInNotice}</strong>
                      <p>{t.signInNoticeText}</p>
                    </div>
                  </div>
                )
              )}
            </>
          )}
          <p className="login-legal">
            <ShieldCheck size={15} />
            {t.loginLegal} <Link href={`/${locale}/privacy`}>{t.privacy}</Link>{" "}
            {t.and} <Link href={`/${locale}/terms`}>{t.terms}</Link>.
          </p>
          <Link className="guest-link" href={`/${locale}`}>
            {t.exploreGuest}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
