"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, ShieldCheck, UserRound } from "lucide-react";
import { SocialSignIn } from "./social-sign-in";
import { words, type Locale } from "@/lib/i18n";
import { Brand } from "./brand";
import { useAuth } from "./auth-provider";
import { PasswordForm, type PasswordMode } from "./account/password-form";
import { accountWords } from "@/lib/account-i18n";
import { accountDestination } from "@/lib/account-auth";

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
  useEffect(() => {
    if (session?.authenticated && mode !== "forgot")
      router.replace(accountDestination(locale, query.get("returnTo")));
  }, [session, router, locale, mode, query]);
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
          {query.get("error") && (
            <div className="notice error" role="alert">
              {query.get("error") === "account_unavailable"
                  ? t.accountUnavailable
                  : t.loginFailed}
            </div>
          )}
          {mode !== "forgot" && (
            <>
              <div className="auth-divider">{a.or}</div>
              <SocialSignIn locale={locale} returnTo={accountDestination(locale, query.get("returnTo"))} />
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
