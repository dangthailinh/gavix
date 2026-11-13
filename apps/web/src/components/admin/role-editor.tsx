"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { adminWords } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";
import { adminError, allRoles, type AdminRole, type AdminUser } from "./admin-api";
import styles from "./admin.module.css";

export function RoleEditor({ user, actorId, locale, onClose, onReload, onSaved }: {
  user: AdminUser; actorId: string; locale: Locale; onClose: () => void;
  onReload: () => void; onSaved: () => void;
}) {
  const t = adminWords(locale);
  const [roles, setRoles] = useState<AdminRole[]>(user.roles);
  const [reason, setReason] = useState("");
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const self = user.id === actorId;
  const eligible = user.status === "ACTIVE" && user.emailVerified;
  const changed = [...roles].sort().join() !== [...user.roles].sort().join();
  const valid = changed && reason.trim().length >= 5 && reason.length <= 500 && !self;
  async function save() {
    if (!valid || busy) return;
    setBusy(true); setError("");
    try {
      await api<AdminUser>(`/admin/users/${user.id}/roles`, {
        method: "PATCH", headers: { "If-Match": `"${user.version}"` },
        body: JSON.stringify({ roles, reason: reason.trim() }),
      });
      onSaved();
    } catch (e) { setError(adminError(e, locale)); setBusy(false); }
  }
  return <section className={styles.editor} aria-labelledby="role-editor-title" aria-busy={busy}>
    <div className={styles.sectionHead}>
      <div><p className={styles.kicker}>{t.manage}</p><h2 id="role-editor-title" ref={heading} tabIndex={-1}>{user.displayName}</h2>
        <p className={styles.muted}>@{user.handle} · {user.email ?? "—"}</p></div>
      <button className="button secondary" disabled={busy} onClick={onClose}>{t.close}</button>
    </div>
    {self ? <p className={styles.notice}>{t.self}</p> : <>
      {!eligible && <p className={styles.notice}>{t.ineligible}</p>}
      {review ? <div className={styles.review}>
        <p className={styles.notice}>{t.warning}</p>
        <dl><dt>{t.before}</dt><dd>{user.roles.join(" · ")}</dd><dt>{t.after}</dt><dd>{roles.join(" · ")}</dd>
          <dt>{t.reason}</dt><dd>{reason}</dd></dl>
        <div className={styles.actions}>
          <button className="button secondary" disabled={busy} onClick={() => setReview(false)}>{t.back}</button>
          <button className="button primary" disabled={busy || !valid} onClick={() => void save()}>{busy ? t.saving : t.confirm}</button>
        </div>
      </div> : <form onSubmit={(event) => { event.preventDefault(); if (valid) { setError(""); setReview(true); } }}>
        <fieldset disabled={busy}><legend>{t.roles}</legend>
          {allRoles.map(role => <label key={role} className={styles.roleOption}>
            <input type="checkbox" checked={roles.includes(role)} disabled={role === "USER" || (!eligible && !user.roles.includes(role))}
              onChange={e => setRoles(e.target.checked ? [...roles, role] : roles.filter(r => r !== role))} />
            <span><strong>{role}</strong><small>{t[`role_${role}`]}</small></span>
          </label>)}
        </fieldset>
        <label className={styles.reason}>{t.reason}<textarea value={reason} onChange={e => setReason(e.target.value)} minLength={5} maxLength={500} required aria-describedby="role-reason-hint" /></label>
        <p id="role-reason-hint" className={styles.muted}>{t.reasonHint}</p>
        <p className={styles.muted}>{t.unchanged}</p>
        <button className="button primary" disabled={!valid || busy}>{t.review}</button>
      </form>}
    </>}
    {error && <div role="alert" className={styles.error}><p>{error}</p><button className="button secondary" disabled={busy} onClick={onReload}>{t.refresh}</button></div>}
  </section>;
}
