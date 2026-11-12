"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api, ApiError, type Account } from "@/lib/api";
import { accountWords, accountError } from "@/lib/account-i18n";
import { accountDestination } from "@/lib/account-auth";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "../auth-provider";
import { useAuthConfig } from "./use-auth-config";
import { TurnstileWidget } from "./turnstile";
import { PasswordFields } from "./password-fields";
export type PasswordMode = "login" | "register" | "forgot";

export function PasswordForm({
  locale,
  mode,
}: {
  locale: Locale;
  mode: PasswordMode;
}) {
  const t = accountWords(locale);
  const { config, failed, retry } = useAuthConfig();
  const { updateAccount } = useAuth();
  const router = useRouter();
  const query = useSearchParams();
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (mode === "register" && password !== fields.get("confirm")) {
      setError(t.mismatch);
      return;
    }
    setBusy(true);
    setError("");
    const path =
      mode === "login"
        ? "/auth/sessions"
        : mode === "register"
          ? "/auth/registrations"
          : "/auth/password-reset-requests";
    const body =
      mode === "login"
        ? { email, password }
        : mode === "register"
          ? { email, password, handle: String(fields.get("handle")), locale }
          : { email, locale };
    try {
      const result = await api<Account>(path, {
        method: "POST",
        headers: { "X-Turnstile-Token": token },
        body: JSON.stringify(body),
      });
      form.reset();
      if (mode === "login") {
        updateAccount(result);
        router.replace(accountDestination(locale, query.get("returnTo")));
      } else setDone(true);
    } catch (cause) {
      setError(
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
    <div className="email-auth">
      {failed ? (
        <div className="notice error" role="alert">
          {t.errors.fallback}{" "}
          <button type="button" className="text-link" onClick={retry}>
            {t.retry}
          </button>
        </div>
      ) : !config ? (
        <p role="status">{t.loading}</p>
      ) : !config.passwordEnabled || !config.turnstileSiteKey ? (
        <p className="notice">{t.disabled}</p>
      ) : done ? (
        <div className="notice" role="status">
          {mode === "forgot" ? t.recoverySent : t.checkEmail}
        </div>
      ) : (
        <form
          className="email-form"
          onSubmit={(event) => void submit(event)}
          aria-label={t[mode]}
        >
          <fieldset disabled={busy}>
            <label>
              {t.email}
              <input
                name="email"
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                maxLength={254}
                required
              />
            </label>
            {mode === "register" && (
              <label>
                {t.handle}
                <input
                  name="handle"
                  autoComplete="nickname"
                  autoCapitalize="none"
                  pattern="[a-z0-9_]{3,32}"
                  minLength={3}
                  maxLength={32}
                  required
                  aria-describedby="handle-help"
                />
                <small id="handle-help">{t.handleHelp}</small>
              </label>
            )}
            {mode !== "forgot" && (
              <PasswordFields locale={locale} creating={mode === "register"} />
            )}
            <TurnstileWidget
              key={attempt}
              siteKey={config.turnstileSiteKey}
              action={mode === "forgot" ? "reset_password" : mode}
              locale={locale}
              onToken={setToken}
            />
            {!token && <small role="status">{t.challengeWaiting}</small>}
            {error && (
              <div className="notice error" role="alert">
                {error}
              </div>
            )}
            <button
              className="button primary"
              type="submit"
              disabled={!token || busy}
            >
              {busy ? t.sending : mode === "forgot" ? t.submitReset : t[mode]}
            </button>
          </fieldset>
        </form>
      )}
      <nav className="account-form-links" aria-label={t.login}>
        {mode === "login" ? (
          <>
            <Link href={`/${locale}/forgot-password`}>{t.forgot}</Link>
            <Link href={`/${locale}/register`}>{t.register}</Link>
          </>
        ) : (
          <Link href={`/${locale}/login`}>{t.backLogin}</Link>
        )}
      </nav>
    </div>
  );
}
