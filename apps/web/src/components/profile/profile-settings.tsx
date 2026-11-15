"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Image, ShieldCheck, Sparkles, Trophy, UserRound } from "lucide-react";
import { api, ApiError, type Account } from "@/lib/api";
import { profileChanged, profileHref, type ProfileSettings, type ProfileSettingsEdit } from "@/lib/profile";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { AccountGate } from "../account";
import { useAuth } from "../auth-provider";
import { StudioDialog } from "../studio-dialog";
import { ProfileAvatar, ProfileFailure } from "./profile-ui";
import { ProfileMediaEditor } from "./profile-media-editor";
import { FeaturedGamesEditor } from "./profile-featured-editor";
import { BadgeEditor } from "../progression/badge-editor";
import type { BadgeShowcaseResult } from "@/lib/progression";

const settingSections = ["info", "images", "privacy", "featured", "progression"] as const;
const settingLabels = { info: "profileInfo", images: "appearance", privacy: "privacy", featured: "featured", progression: "progression" } as const;
const settingIcons = { info: UserRound, images: Image, privacy: ShieldCheck, featured: Sparkles, progression: Trophy };
function subscribeSection(changed: () => void) { window.addEventListener("hashchange", changed); return () => window.removeEventListener("hashchange", changed); }
function currentSection() { const value = window.location.hash.replace("#profile-", ""); return settingSections.find(section => section === value) ?? "info"; }
const serverSection = () => "info" as const;

type Snapshot = { account: Account; settings: ProfileSettings };
export function ProfileSettingsPage({ locale }: { locale: Locale }) {
  return <AccountGate locale={locale}>{user => <SettingsLoader key={user.id} locale={locale} />}</AccountGate>;
}
function SettingsLoader({ locale }: { locale: Locale }) {
  const t = profileWords(locale), [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ revision: number; data?: Snapshot; error?: unknown }>();
  useEffect(() => {
    const abort = new AbortController();
    async function load() {
      try {
        // Reads can straddle an edit in another tab. Only open an editor on matching versions.
        for (let attempt = 0; attempt < 3; attempt++) {
          const [account, settings] = await Promise.all([api<Account>("/me", { signal: abort.signal }), api<ProfileSettings>("/me/profile-settings", { signal: abort.signal })]);
          if (account.version === settings.version) { if (!abort.signal.aborted) setResult({ revision, data: { account, settings } }); return; }
        }
        throw new ApiError("PROFILE_VERSION_CONFLICT", 412);
      } catch (error) { if (!abort.signal.aborted) setResult({ revision, error }); }
    }
    void load(); return () => abort.abort();
  }, [revision]);
  const current = result?.revision === revision ? result : undefined;
  return <div className="content-width profile-page profile-settings-shell">
    {current?.error !== undefined ? <ProfileFailure locale={locale} error={current.error} retry={() => setRevision(n => n + 1)} />
      : current?.data ? <SettingsEditor key={revision} initial={current.data} locale={locale} reload={() => setRevision(n => n + 1)} />
      : <p className="profile-panel" role="status">{t.loading}</p>}
  </div>;
}
function SettingsEditor({ initial, locale, reload }: { initial: Snapshot; locale: Locale; reload: () => void }) {
  const t = profileWords(locale), { updateAccount } = useAuth();
  const section = useSyncExternalStore(subscribeSection, currentSection, serverSection);
  const [snapshot, setSnapshot] = useState(initial), [busy, setBusy] = useState(false), [conflict, setConflict] = useState(false);
  const [dirty, setDirty] = useState<Record<string, boolean>>({}), [discard, setDiscard] = useState(false);
  const isDirty = Object.values(dirty).some(Boolean), disabled = busy || snapshot.settings.moderated || conflict;
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);
  async function save<T>(run: (version: number) => Promise<T>, consume: (value: T) => Snapshot) {
    setBusy(true);
    try { const data = await run(snapshot.settings.version); const next = consume(data); setSnapshot(next); updateAccount(next.account); profileChanged(); return data; }
    catch (error) { if (error instanceof ApiError && error.status === 412) setConflict(true); throw error; }
    finally { setBusy(false); }
  }
  async function saveInfo(info: Pick<Account, "displayName" | "handle" | "bio" | "locale">) {
    return save(version => api<Account>("/me", { method: "PATCH", headers: { "If-Match": `"${version}"` }, body: JSON.stringify(info) }),
      account => ({ account, settings: { ...snapshot.settings, version: account.version } }));
  }
  async function saveSettings(edit: ProfileSettingsEdit) {
    return save(version => api<ProfileSettings>("/me/profile-settings", { method: "PATCH", headers: { "If-Match": `"${version}"` }, body: JSON.stringify(edit) }),
      settings => ({ settings, account: { ...snapshot.account, version: settings.version } }));
  }
  async function saveMedia(slot: "avatar" | "banner", file?: File) {
    return save(version => api<ProfileSettings>(`/me/profile-media/${slot}`, { method: file ? "PUT" : "DELETE",
      headers: { "If-Match": `"${version}"`, ...(file ? { "Content-Type": file.type } : {}) }, ...(file ? { body: file } : {}) }),
      settings => ({ settings, account: { ...snapshot.account, version: settings.version } }));
  }
  async function saveBadge(badgeId: string | null) {
    return save(version => api<BadgeShowcaseResult>("/me/featured-badge", { method: "PUT", headers: { "If-Match": `"${version}"` }, body: JSON.stringify({ badgeId }) }),
      result => ({ account: { ...snapshot.account, version: result.version }, settings: { ...snapshot.settings, version: result.version, featuredBadgeId: result.badgeId } }));
  }
  return <>
    {snapshot.settings.moderated && <p className="notice error" role="alert">{t.moderated}</p>}
    {conflict && <div className="notice error" role="alert">{t.conflict}<button className="button secondary" onClick={() => setDiscard(true)}>{t.reloadLatest}</button></div>}
    <div className="profile-settings-layout">
      <aside className="profile-settings-nav">
        <Link className="profile-settings-person" href={profileHref(locale, snapshot.account.id)}><ProfileAvatar user={{ ...snapshot.account, avatarUrl: snapshot.settings.avatarUrl }} /><span><strong>{snapshot.account.displayName}</strong><small>@{snapshot.account.handle}</small></span><ExternalLink size={15} /></Link>
        <p className="profile-nav-group">{t.myProfile}</p>
        <nav aria-label={t.settings}>{settingSections.map(item => { const Icon = settingIcons[item]; return <a key={item} href={`#profile-${item}`} aria-current={section === item ? "page" : undefined} onClick={event => {
          event.preventDefault(); window.history.replaceState(window.history.state, "", `#profile-${item}`); window.dispatchEvent(new HashChangeEvent("hashchange"));
        }}><Icon size={20} /><span>{t[settingLabels[item]]}</span>{dirty[item === "images" ? "media" : item] && <i aria-label={t.unsaved} />}</a>; })}</nav>
        <div className="profile-settings-links"><Link href={`/${locale}/account`}><ShieldCheck size={19} />{t.account}</Link><Link href={profileHref(locale, snapshot.account.id)}><ArrowLeft size={19} />{t.back}</Link></div>
        {isDirty && <p className="profile-hint" role="status">{t.unsaved}</p>}
      </aside>
      <div className="profile-settings-content">
        <header className="profile-settings-heading"><h1>{t.edit}</h1><p>{t.settingsHelp}</p></header>
        <div hidden={section !== "info"}><InfoEditor account={snapshot.account} locale={locale} disabled={disabled} save={saveInfo} dirty={value => setDirty(old => ({ ...old, info: value }))} /></div>
        <div hidden={section !== "images"}><ProfileMediaEditor settings={snapshot.settings} locale={locale} disabled={disabled} save={saveMedia} dirty={value => setDirty(old => ({ ...old, media: value }))} /></div>
        <div hidden={section !== "privacy"}><PrivacyEditor settings={snapshot.settings} locale={locale} disabled={disabled} save={saveSettings} dirty={value => setDirty(old => ({ ...old, privacy: value }))} /></div>
        <div hidden={section !== "featured"}><FeaturedGamesEditor settings={snapshot.settings} locale={locale} disabled={disabled} save={saveSettings} dirty={value => setDirty(old => ({ ...old, featured: value }))} /></div>
        {section === "progression" && <BadgeEditor userId={snapshot.account.id} locale={locale} selected={snapshot.settings.featuredBadgeId} disabled={disabled} save={saveBadge} />}
      </div>
    </div>
    <StudioDialog open={discard} title={t.discard} description={t.discardHelp} closeLabel={t.close} onClose={() => setDiscard(false)}>
      <div className="profile-actions"><button className="button secondary" onClick={() => setDiscard(false)}>{t.cancel}</button><button className="button primary" onClick={reload}>{t.reloadLatest}</button></div>
    </StudioDialog>
  </>;
}
function InfoEditor({ account, locale, disabled, save, dirty }: { account: Account; locale: Locale; disabled: boolean; save: (info: Pick<Account, "displayName" | "handle" | "bio" | "locale">) => Promise<Account>; dirty: (value: boolean) => void }) {
  const t = profileWords(locale), [draft, setDraft] = useState({ displayName: account.displayName, handle: account.handle, bio: account.bio, locale: account.locale });
  const [error, setError] = useState<unknown>(), [saved, setSaved] = useState(false), [pending, setPending] = useState(false);
  function edit(patch: Partial<typeof draft>) { setDraft(old => ({ ...old, ...patch })); dirty(true); setSaved(false); }
  async function submit() {
    setPending(true); setError(undefined); setSaved(false);
    try { const updated = await save(draft); setDraft({ displayName: updated.displayName, handle: updated.handle, bio: updated.bio, locale: updated.locale }); dirty(false); setSaved(true); }
    catch (error) { setError(error); } finally { setPending(false); }
  }
  return <section id="profile-info" className="profile-panel"><h2>{t.profileInfo}</h2><p className="profile-section-description">{t.infoHelp}</p>
    <form onSubmit={e => { e.preventDefault(); void submit(); }}><fieldset disabled={disabled}>
      <div className="form-row"><label>{t.displayName}<input required maxLength={80} autoComplete="nickname" value={draft.displayName} onChange={e => edit({ displayName: e.target.value })} /></label>
        <label>{t.handle}<input aria-label={t.handle} aria-describedby="profile-handle-help" required pattern="[a-z0-9_]{3,32}" minLength={3} maxLength={32} autoCapitalize="none" autoCorrect="off" value={draft.handle} onChange={e => edit({ handle: e.target.value })} /><small id="profile-handle-help">{t.handleHelp}</small></label></div>
      <div className="profile-address"><span>{t.profileAddress}</span><code>/u/{draft.handle || "…"}</code></div>
      <label>{t.bio}<textarea aria-label={t.bio} rows={4} maxLength={1000} value={draft.bio} onChange={e => edit({ bio: e.target.value })} /><small>{draft.bio.length}/1000</small></label>
      <label className="profile-language-field">{t.locale}<select aria-label={t.locale} value={draft.locale} onChange={e => edit({ locale: e.target.value as Locale })}><option value="vi">Tiếng Việt</option><option value="en">English</option></select></label>
      <div className="profile-editor-footer"><small>{t.publicInfoNote}</small><button className="button primary">{pending ? t.saving : t.save}</button></div>
    </fieldset>{saved && <p className="notice success" role="status">{t.saved}</p>}{error !== undefined && <ProfileFailure locale={locale} error={error} />}</form>
  </section>;
}
const visibilityFields = ["profileVisibility", "libraryVisibility", "reviewsVisibility", "friendsVisibility", "followersVisibility", "followingVisibility", "activityVisibility", "commentsVisibility", "progressionVisibility", "playtimeVisibility"] as const;
function PrivacyEditor({ settings, locale, disabled, save, dirty }: { settings: ProfileSettings; locale: Locale; disabled: boolean; save: (edit: ProfileSettingsEdit) => Promise<ProfileSettings>; dirty: (value: boolean) => void }) {
  const t = profileWords(locale), [draft, setDraft] = useState<ProfileSettingsEdit>(() => Object.fromEntries([...visibilityFields, "commentPermission" as const].map(key => [key, settings[key]])));
  const [error, setError] = useState<unknown>(), [saved, setSaved] = useState(false), [pending, setPending] = useState(false);
  function edit(patch: ProfileSettingsEdit) { setDraft(old => ({ ...old, ...patch })); dirty(true); setSaved(false); }
  async function submit() {
    setPending(true); setError(undefined); setSaved(false);
    try { await save(draft); dirty(false); setSaved(true); } catch (error) { setError(error); } finally { setPending(false); }
  }
  return <section id="profile-privacy" className="profile-panel"><h2>{t.privacy}</h2><p className="muted">{t.privacyHelp}</p>
    <form onSubmit={e => { e.preventDefault(); void submit(); }}><fieldset disabled={disabled}>
      <div className="profile-privacy-grid">{visibilityFields.map(key => <label key={key}>{t[key]}<select aria-label={t[key]} value={draft[key]} onChange={e => edit({ [key]: e.target.value })}>
        {(["PUBLIC", "FRIENDS_ONLY", "PRIVATE"] as const).map(value => <option key={value} value={value}>{t[value]}</option>)}</select></label>)}
        <label>{t.commentPermission}<select aria-label={t.commentPermission} value={draft.commentPermission} onChange={e => edit({ commentPermission: e.target.value as ProfileSettings["commentPermission"] })}>
          {(["DISABLED", "FRIENDS_ONLY", "VERIFIED_USERS"] as const).map(value => <option key={value} value={value}>{t[value]}</option>)}</select></label></div>
      <button className="button primary">{pending ? t.saving : t.save}</button>
    </fieldset>{saved && <p className="notice success" role="status">{t.saved}</p>}{error !== undefined && <ProfileFailure locale={locale} error={error} />}</form></section>;
}
