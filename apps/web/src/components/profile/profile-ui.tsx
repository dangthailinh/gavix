"use client";
/* Private media must bypass the shared Next image optimizer and its cache. */
/* eslint-disable @next/next/no-img-element */
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Gamepad2, LockKeyhole, UserRound } from "lucide-react";
import { api } from "@/lib/api";
import { profileChanged, profileError, profileHref, type ProfileGame, type ProfileIdentity } from "@/lib/profile";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { StudioDialog } from "../studio-dialog";

export function ProfileAvatar({ user, large = false }: { user: Pick<ProfileIdentity, "avatarUrl" | "displayName">; large?: boolean }) {
  return <span className={`profile-avatar${large ? " profile-avatar-large" : ""}`}>
    {user.avatarUrl ? <img src={user.avatarUrl} alt="" width={large ? 112 : 44} height={large ? 112 : 44} /> : <UserRound aria-hidden size={large ? 42 : 20} />}
  </span>;
}
export function PersonLink({ user, locale }: { user: ProfileIdentity; locale: Locale }) {
  return <Link className="profile-person" href={profileHref(locale, user.id)}><ProfileAvatar user={user} />
    <span><strong>{user.displayName}</strong><small>@{user.handle}</small></span></Link>;
}
export function ProfileEmpty({ locale, children, locked = false }: { locale: Locale; children?: ReactNode; locked?: boolean }) {
  const t = profileWords(locale);
  return <div className="profile-empty">{locked ? <LockKeyhole aria-hidden size={26} /> : <Gamepad2 aria-hidden size={26} />}
    <p>{children ?? (locked ? t.privateSection : t.empty)}</p>{locked && <small>{t.privateHelp}</small>}</div>;
}
export function ProfileFailure({ locale, error, retry }: { locale: Locale; error: unknown; retry?: () => void }) {
  const t = profileWords(locale);
  return <div className="notice error" role="alert"><span>{profileError(error, locale)}</span>
    {retry && <button className="button ghost" onClick={retry}>{t.retry}</button>}</div>;
}
export function MoreButton({ locale, cursor, loading, more }: { locale: Locale; cursor?: string | null; loading: boolean; more: () => void }) {
  const t = profileWords(locale);
  return <div className="profile-more">{loading ? <p role="status">{t.loading}</p> : cursor ? <button className="button secondary" onClick={more}>{t.more}</button> : null}</div>;
}
export function GameTiles({ games, locale }: { games: ProfileGame[]; locale: Locale }) {
  return <div className="profile-game-grid">{games.map(game => <Link className="profile-game" key={game.id} href={`/${locale}/games/${game.id}`}>
    <span className="profile-game-cover">{game.coverUrl ? <img src={game.coverUrl} alt="" loading="lazy" /> : <Gamepad2 size={36} aria-hidden />}</span>
    <span><strong>{game.title}</strong><small>{game.platform}</small></span>
  </Link>)}</div>;
}
export function ProfileAction({ locale, label, path, method = "POST", body, changed, confirmation, description, disabled, primary = false }: {
  locale: Locale; label: string; path: string; method?: string; body?: unknown; changed: () => void;
  confirmation?: string; description?: string; disabled?: boolean; primary?: boolean;
}) {
  const t = profileWords(locale), [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>();
  async function run() {
    setBusy(true); setError(undefined);
    try { await api(path, { method, ...(body ? { body: JSON.stringify(body) } : {}) }); setOpen(false); changed(); profileChanged(); }
    catch (error) { setError(error); } finally { setBusy(false); }
  }
  return <div className="profile-action">
    <button className={`button ${primary ? "primary" : "secondary"}`} disabled={busy || disabled} onClick={() => confirmation ? setOpen(true) : void run()}>{busy ? t.loading : label}</button>
    {!open && error !== undefined && <ProfileFailure locale={locale} error={error} />}
    {confirmation && <StudioDialog open={open} onClose={() => { if (!busy) { setOpen(false); setError(undefined); } }} title={confirmation} description={description} closeLabel={t.close}>
      {error !== undefined && <ProfileFailure locale={locale} error={error} />}
      <div className="profile-actions"><button className="button secondary" disabled={busy} onClick={() => setOpen(false)}>{t.cancel}</button>
        <button className="button primary" disabled={busy} onClick={() => void run()}>{busy ? t.loading : t.confirm}</button></div>
    </StudioDialog>}
  </div>;
}
export function ProfileReportButton({ locale, kind, targetId }: { locale: Locale; kind: "PROFILE" | "PROFILE_COMMENT"; targetId: string }) {
  const t = profileWords(locale), [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [sent, setSent] = useState(false);
  const [reason, setReason] = useState(""), [error, setError] = useState<unknown>();
  async function submit() {
    setBusy(true); setError(undefined);
    try { await api("/profile-reports", { method: "POST", body: JSON.stringify({ kind, targetId, reason: reason.trim() }) }); setSent(true); setOpen(false); }
    catch (error) { setError(error); } finally { setBusy(false); }
  }
  return <>{sent ? <small role="status">{t.reportSent}</small> : <button className="button ghost" onClick={() => setOpen(true)}>{t.report}</button>}
    <StudioDialog open={open} title={t.report} description={t.reportHelp} closeLabel={t.close} onClose={() => { if (!busy) setOpen(false); }}>
      <form onSubmit={e => { e.preventDefault(); void submit(); }}><label>{t.reportReason}<textarea required maxLength={500} rows={4} value={reason} onChange={e => setReason(e.target.value)} /></label>
        {error !== undefined && <ProfileFailure locale={locale} error={error} />}
        <button className="button primary" disabled={busy || !reason.trim()}>{busy ? t.loading : t.sendReport}</button></form>
    </StudioDialog></>;
}
