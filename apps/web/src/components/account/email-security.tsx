"use client";
import { useState } from "react";
import Link from "next/link";
import { api, ApiError, type Account } from "@/lib/api";
import { accountWords, accountError } from "@/lib/account-i18n";
import type { Locale } from "@/lib/i18n";
import { useAuthConfig } from "./use-auth-config";
import { TurnstileWidget } from "./turnstile";
export function EmailSecurity({
  locale,
  user,
}: {
  locale: Locale;
  user: Account;
}) {
  const t = accountWords(locale);
  const { config, failed, retry } = useAuthConfig();
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function resend() {
    if (!token || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await api("/auth/verification-requests", {
        method: "POST",
        headers: { "X-Turnstile-Token": token },
      });
      setMessage(t.verificationSent);
    } catch (cause) {
      setMessage(
        accountError(
          locale,
          cause instanceof ApiError ? cause.code : "fallback",
        ),
      );
    } finally {
      setBusy(false);
      setToken("");
      setAttempt((v) => v + 1);
    }
  }
  return (
    <div className="email-security">
      <strong>{user.emailVerified ? t.verified : t.unverified}</strong>
      <p>{user.email ?? t.noEmail}</p>
      {!user.emailVerified && <p>{t.unverifiedHelp}</p>}
      {failed && (
        <p role="alert">
          {t.errors.fallback}{" "}
          <button className="text-link" onClick={retry}>
            {t.retry}
          </button>
        </p>
      )}
      {user.email && config?.passwordEnabled && config.turnstileSiteKey && (
        <>
          {!user.emailVerified && (
            <>
              <TurnstileWidget
                key={attempt}
                locale={locale}
                siteKey={config.turnstileSiteKey}
                action="verify_email"
                onToken={setToken}
              />
              <button
                className="button secondary"
                onClick={() => void resend()}
                disabled={!token || busy}
              >
                {busy ? t.sending : t.resend}
              </button>
            </>
          )}
          <Link className="text-link" href={`/${locale}/forgot-password`}>
            {t.forgot}
          </Link>
        </>
      )}
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
