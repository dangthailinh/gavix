"use client";
import { useEffect, useRef, useState } from "react";
import { accountWords } from "@/lib/account-i18n";
import type { Locale } from "@/lib/i18n";

type Turnstile = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme: "dark";
      language: string;
      size: "flexible" | "compact";
      "response-field": boolean;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      "timeout-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}
let loading: Promise<Turnstile> | undefined;
function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (loading) return loading;
  loading = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.nonce =
      document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce ?? "";
    const fail = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error("CHALLENGE_UNAVAILABLE"));
    };
    const timer = window.setTimeout(fail, 15000);
    script.onerror = fail;
    script.onload = () => {
      clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });
  return loading;
}

export function TurnstileWidget({
  siteKey,
  action,
  locale,
  onToken,
}: {
  siteKey: string;
  action: "login" | "register" | "verify_email" | "reset_password";
  locale: Locale;
  onToken: (token: string) => void;
}) {
  const t = accountWords(locale);
  const element = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  useEffect(() => {
    callback.current = onToken;
  }, [onToken]);
  const [failure, setFailure] = useState<"error" | "expired" | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let widget: string | undefined;
    let api: Turnstile | undefined;
    let observer: ResizeObserver | undefined;
    let size: "flexible" | "compact" | undefined;
    const fail = (kind: "error" | "expired") => {
      if (active) {
        callback.current("");
        setFailure(kind);
      }
    };
    loadTurnstile()
      .then((loaded) => {
        if (!active || !element.current) return;
        api = loaded;
        const render = () => {
          if (!active || !element.current) return;
          const nextSize =
            element.current.clientWidth < 300 ? "compact" : "flexible";
          if (size === nextSize) return;
          if (widget !== undefined) loaded.remove(widget);
          callback.current("");
          size = nextSize;
          widget = loaded.render(element.current, {
            sitekey: siteKey,
            action,
            theme: "dark",
            language: locale,
            size,
            "response-field": false,
            callback: (token) => {
              if (active) {
                setFailure(null);
                callback.current(token);
              }
            },
            "expired-callback": () => fail("expired"),
            "error-callback": () => fail("error"),
            "timeout-callback": () => fail("expired"),
          });
        };
        render();
        observer = new ResizeObserver(render);
        observer.observe(element.current);
      })
      .catch(() => fail("error"));
    return () => {
      active = false;
      observer?.disconnect();
      if (widget !== undefined) api?.remove(widget);
    };
  }, [siteKey, action, locale, attempt]);
  return (
    <div className="challenge-field" role="group" aria-label={t.challengeLabel}>
      <div ref={element} />
      {failure && (
        <div role="alert">
          <p>{failure === "expired" ? t.challengeExpired : t.challengeError}</p>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              onToken("");
              setFailure(null);
              setAttempt((v) => v + 1);
            }}
          >
            {t.retry}
          </button>
        </div>
      )}
      <small>{t.privacy}</small>
    </div>
  );
}
