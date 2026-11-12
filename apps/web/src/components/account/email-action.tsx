"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { emailLinkToken } from "@/lib/account-auth";
import { accountWords, accountError } from "@/lib/account-i18n";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "../auth-provider";
import { PasswordFields } from "./password-fields";

export function EmailAction({
  locale,
  action,
}: {
  locale: Locale;
  action: "verify" | "reset";
}) {
  const t = accountWords(locale);
  const { reload } = useAuth();
  const token = useRef("");
  const [linkState, setLinkState] = useState<"loading" | "valid" | "invalid">(
    "loading",
  );
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    // Keep the one-time token in memory, not history, storage, query strings or automatic POSTs.
    if (!token.current) token.current = emailLinkToken(window.location.hash);
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname,
    );
    // The fragment exists only in the browser; synchronize once after hydration and scrub it.
    setLinkState(token.current ? "valid" : "invalid");
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !token.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = String(fields.get("password") ?? "");
    if (action === "reset" && password !== fields.get("confirm")) {
      setError(t.mismatch);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api(
        action === "verify"
          ? "/auth/email-verifications"
          : "/auth/password-resets",
        {
          method: "POST",
          body: JSON.stringify(
            action === "verify"
              ? { token: token.current }
              : { token: token.current, newPassword: password },
          ),
        },
      );
      token.current = "";
      form.reset();
      setDone(true);
      await reload();
    } catch (cause) {
      setError(
        accountError(
          locale,
          cause instanceof ApiError ? cause.code : "fallback",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="email-action-card">
      <ShieldCheck size={30} />
      <h1>{action === "verify" ? t.verify : t.savePassword}</h1>
      <p className="muted">
        {action === "verify" ? t.verifyIntro : t.resetIntro}
      </p>
      {linkState === "loading" ? (
        <p role="status">{t.loading}</p>
      ) : done ? (
        <div className="notice" role="status">
          {action === "verify" ? t.verifySuccess : t.resetSuccess}
        </div>
      ) : linkState === "invalid" ? (
        <p className="notice error" role="alert">
          {t.invalidLink}
        </p>
      ) : (
        <form className="email-form" onSubmit={(event) => void submit(event)}>
          <fieldset disabled={busy}>
            {action === "reset" && <PasswordFields locale={locale} creating />}
            {error && (
              <div className="notice error" role="alert">
                {error}
              </div>
            )}
            <button className="button primary" disabled={busy}>
              {busy
                ? t.sending
                : action === "verify"
                  ? t.verify
                  : t.savePassword}
            </button>
          </fieldset>
        </form>
      )}
      <nav className="account-form-links">
        <Link href={`/${locale}/login`}>{t.backLogin}</Link>
        <Link
          href={`/${locale}/${action === "reset" ? "forgot-password" : "account"}`}
        >
          {action === "reset" ? t.submitReset : t.account}
        </Link>
      </nav>
    </section>
  );
}
