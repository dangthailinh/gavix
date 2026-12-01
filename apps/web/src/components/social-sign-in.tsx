"use client";
import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { api, type Provider } from "@/lib/api";
import { words, type Locale } from "@/lib/i18n";
import { socialProviders, SocialProviderIcon, type SocialProvider } from "./social-provider-icon";

export function SocialSignIn({ locale, returnTo, preferred }: {
  locale: Locale;
  returnTo: string;
  preferred?: SocialProvider | null;
}) {
  const t = words(locale);
  const [providers, setProviders] = useState<Provider[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<SocialProvider | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    api<Provider[]>("/auth/providers")
      .then(value => { if (active) setProviders(value); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);
  async function signIn(provider: SocialProvider) {
    setBusy(provider);
    setMessage("");
    try {
      const result = await api<{ authorizationUrl: string }>(
        `/auth/oauth/${provider}`,
        { method: "POST", body: JSON.stringify({ locale, returnTo }) },
      );
      window.location.assign(result.authorizationUrl);
    } catch {
      setMessage(t.loginFailed);
      setBusy(null);
    }
  }
  const ordered = preferred ? [preferred, ...socialProviders.filter(p => p !== preferred)] : socialProviders;
  const enabled = providers?.some(p => p.enabled);
  return (
    <>
      {message && <p className="notice error" role="alert">{message}</p>}
      <div className="social-buttons">
        {ordered.map((provider) => {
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
              <SocialProviderIcon provider={provider} />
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
          <button className="text-link" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>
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
  );
}
