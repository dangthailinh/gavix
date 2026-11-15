"use client";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import type { ReleasePage } from "@/lib/drive-upload";
import type { ProfileGame, ProfileSettings, ProfileSettingsEdit } from "@/lib/profile";
import type { components } from "@gavix/api-contract";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { ProfileFailure } from "./profile-ui";

export function FeaturedGamesEditor({ settings, locale, disabled, save, dirty }: {
  settings: ProfileSettings; locale: Locale; disabled: boolean;
  save: (edit: ProfileSettingsEdit) => Promise<ProfileSettings>; dirty: (value: boolean) => void;
}) {
  const t = profileWords(locale), [ids, setIds] = useState(settings.featuredGameIds), [open, setOpen] = useState(false);
  const [error, setError] = useState<unknown>(), [saved, setSaved] = useState(false), [pending, setPending] = useState(false);
  async function submit() {
    setPending(true); setError(undefined); setSaved(false);
    try { const result = await save({ featuredGameIds: ids }); setIds(result.featuredGameIds); dirty(false); setSaved(true); }
    catch (error) { setError(error); } finally { setPending(false); }
  }
  return <section id="profile-featured" className="profile-panel"><h2>{t.featured}</h2>
    {open ? <form onSubmit={e => { e.preventDefault(); void submit(); }}><fieldset disabled={disabled}>
      <ProfileFeaturedEditor locale={locale} ids={ids} initialGames={[]} disabled={disabled} change={value => { setIds(value); dirty(true); setSaved(false); }} />
      <button className="button primary">{pending ? t.saving : t.save}</button>
    </fieldset></form> : <><p className="muted">{t.featuredHelp}</p><p>{ids.length}/6 {t.selected}</p><button className="button secondary" disabled={disabled} onClick={() => setOpen(true)}>{t.selectGame}</button></>}
    {saved && <p className="notice success" role="status">{t.saved}</p>}{error !== undefined && <ProfileFailure locale={locale} error={error} />}
  </section>;
}

export function ProfileFeaturedEditor({ locale, ids, initialGames, disabled, change }: {
  locale: Locale; ids: string[]; initialGames: ProfileGame[]; disabled: boolean; change: (ids: string[]) => void;
}) {
  const t = profileWords(locale), [query, setQuery] = useState(""), [search, setSearch] = useState(""), [page, setPage] = useState(0);
  const [known, setKnown] = useState<Record<string, string>>(() => Object.fromEntries(initialGames.map(game => [game.id, game.title])));
  const results = useResource<ReleasePage>(`/games?q=${encodeURIComponent(search)}&page=${page}`);
  const missing = ids.filter(id => !known[id]).join(",");
  useEffect(() => {
    if (!missing) return;
    const abort = new AbortController();
    void Promise.all(missing.split(",").map(async id => {
      try { const data = await api<components["schemas"]["GameDetail"]>(`/games/${id}`, { signal: abort.signal }); return [id, data.release.title] as const; }
      catch { return [id, t.unavailableGame] as const; }
    })).then(rows => { if (!abort.signal.aborted) setKnown(old => ({ ...old, ...Object.fromEntries(rows) })); });
    return () => abort.abort();
  }, [missing, t.unavailableGame]);
  return <>
    <p className="muted">{t.featuredHelp}</p><p>{ids.length}/6 {t.selected}</p>
    <ol className="profile-featured-selected">{ids.map(id => <li key={id}><span>{known[id] ?? t.loading}</span><button type="button" className="icon-button" disabled={disabled} aria-label={`${t.remove}: ${known[id] ?? t.loading}`} onClick={() => change(ids.filter(value => value !== id))}><X size={16} /></button></li>)}</ol>
    <div className="profile-search"><label>{t.searchGame}<input type="search" value={query} onChange={e => setQuery(e.target.value)} maxLength={100}
      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); setSearch(query.trim()); setPage(0); } }} /></label>
      <button type="button" className="button secondary" onClick={() => { setSearch(query.trim()); setPage(0); }}><Search size={16} />{t.selectGame}</button></div>
    {results.error && <ProfileFailure locale={locale} error={results.error} retry={results.reload} />}
    {!results.data && !results.error && <p role="status">{t.loading}</p>}
    {results.data?.items.length === 0 && <p className="profile-hint">{t.empty}</p>}
    <div className="profile-game-picker">{results.data?.items.map(game => <label key={game.gameId}>
      <input type="checkbox" checked={ids.includes(game.gameId)} disabled={disabled || (ids.length >= 6 && !ids.includes(game.gameId))} onChange={e => {
        setKnown(old => ({ ...old, [game.gameId]: game.title }));
        change(e.target.checked ? [...ids, game.gameId] : ids.filter(id => id !== game.gameId));
      }} /><span><strong>{game.title}</strong><small>{game.platform}</small></span></label>)}</div>
    {(page > 0 || results.data?.hasMore) && <div className="profile-actions">
      <button type="button" className="button secondary" disabled={!page} onClick={() => setPage(n => n - 1)}>←</button>
      <button type="button" className="button secondary" disabled={!results.data?.hasMore} onClick={() => setPage(n => n + 1)}>{t.more}</button>
    </div>}
  </>;
}
