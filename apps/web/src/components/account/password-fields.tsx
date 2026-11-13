"use client";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { accountWords } from "@/lib/account-i18n";
import type { Locale } from "@/lib/i18n";
export function PasswordFields({
  locale,
  creating = false,
}: {
  locale: Locale;
  creating?: boolean;
}) {
  const t = accountWords(locale);
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <>
      <div className="password-field">
        <label htmlFor={`${id}-password`}>{t.password}</label>
        <div className="password-input">
          <input
            id={`${id}-password`}
            name="password"
            type={visible ? "text" : "password"}
            autoComplete={creating ? "new-password" : "current-password"}
            minLength={creating ? 12 : 1}
            maxLength={128}
            required
            aria-describedby={creating ? `${id}-help` : undefined}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? t.hide : t.show}
            aria-pressed={visible}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {creating && <small id={`${id}-help`}>{t.passwordHelp}</small>}
      </div>
      {creating && (
        <label>
          {t.confirm}
          <input
            name="confirm"
            type={visible ? "text" : "password"}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
          />
        </label>
      )}
    </>
  );
}
