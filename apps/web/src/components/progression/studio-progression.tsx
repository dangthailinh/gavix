"use client";
import { useEffect, useState } from "react";
import { Plus, Trophy, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import { progressionWords } from "@/lib/progression-i18n";
import { progressionError, type AchievementCatalog, type AchievementDefinition, type GameServerKey } from "@/lib/progression";
import type { Locale } from "@/lib/i18n";
import { StudioDialog } from "../studio-dialog";

export function StudioProgression({ gameId, locale }: { gameId: string; locale: Locale }) {
  const t = progressionWords(locale), [open, setOpen] = useState(false);
  const data = useResource<AchievementCatalog>(open ? `/studio/games/${gameId}/progression` : null, gameId);
  return <section className="studio-progression"><button className="studio-progression-toggle" aria-expanded={open} onClick={() => setOpen(v => !v)}><Trophy size={22} /><span>{t.studio}</span><span>{open ? "−" : "+"}</span></button>
    {open && <>{!data.data && !data.error && <p role="status">{t.loading}</p>}{data.error && <p role="alert">{progressionError(data.error, locale)} <button onClick={data.reload}>{t.retry}</button></p>}
      {data.data && <CatalogEditor key={`${gameId}:${data.data.version}`} initial={data.data} locale={locale} reload={data.reload} />}</>}
  </section>;
}
function CatalogEditor({ initial, locale, reload }: { initial: AchievementCatalog; locale: Locale; reload: () => void }) {
  const t = progressionWords(locale), [catalog, setCatalog] = useState(initial), [draft, setDraft] = useState(initial.achievements);
  const [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [saved, setSaved] = useState(false), [secret, setSecret] = useState<string>(), [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<"publish" | "key" | "revoke" | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(catalog.achievements), total = draft.reduce((sum, row) => sum + row.xp, 0), published = catalog.publishedAt !== null;
  const path = `/studio/games/${catalog.gameId}/progression`;
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [dirty]);
  function edit(index: number, patch: Partial<AchievementDefinition>) { setDraft(rows => rows.map((row, i) => i === index ? { ...row, ...patch } : row)); setSaved(false); }
  async function mutate(action: "save" | "publish" | "key" | "revoke" | "enabled") {
    setBusy(true); setError(undefined); setSaved(false);
    const headers = { "If-Match": `"${catalog.version}"` };
    try {
      if (action === "key") { const result = await api<GameServerKey>(`${path}/server-key`, { method: "POST", headers }); setSecret(result.secret); setCopied(false); }
      else if (action === "revoke") { await api(`${path}/server-key`, { method: "DELETE", headers }); setSecret(undefined); }
      else {
        const next = await api<AchievementCatalog>(action === "publish" ? `${path}/publish` : path, { method: action === "save" ? "PUT" : action === "enabled" ? "PATCH" : "POST", headers,
          ...(action === "save" ? { body: JSON.stringify({ achievements: draft }) } : action === "enabled" ? { body: JSON.stringify({ enabled: !catalog.enabled }) } : {}) });
        setCatalog(next); setDraft(next.achievements); setSaved(true);
      }
      if (action === "key" || action === "revoke") setCatalog(await api<AchievementCatalog>(path));
      setConfirm(null);
    } catch (e) { setError(e); } finally { setBusy(false); }
  }
  return <div className="studio-achievement-editor"><p className="muted">{t.studioHelp}</p><div className="achievement-catalog-status"><span>{published ? t.published : t.draft}</span><strong>{total} / 1.000 XP</strong><span>{catalog.enabled ? t.enabled : t.disabled}</span></div>
    <p className="muted">{t.rules}</p>{published && <p className="notice">{t.immutable}</p>}
    <form onSubmit={e => { e.preventDefault(); void mutate("save"); }}><fieldset disabled={busy || published}>
      {draft.map((row, index) => <article className="achievement-definition" key={index}><div className="section-heading"><h3>{t.achievements} {index + 1}</h3>{!published && <button className="button ghost" type="button" aria-label={`${t.remove} ${row.title || index + 1}`} onClick={() => setDraft(rows => rows.filter((_, i) => i !== index))}><Trash2 size={17} /></button>}</div>
        <div className="form-row"><label>{t.definitionKey}<input required maxLength={64} pattern="[A-Z][A-Z0-9_]{0,63}" value={row.key} onChange={e => edit(index, { key: e.target.value })} /></label><label>{t.title}<input required maxLength={80} value={row.title} onChange={e => edit(index, { title: e.target.value })} /></label></div>
        <label>{t.description}<textarea required maxLength={500} rows={2} value={row.description} onChange={e => edit(index, { description: e.target.value })} /></label>
        <div className="achievement-definition-numbers"><label>{t.xp}<input type="number" min={5} max={200} step={5} required value={row.xp} onChange={e => edit(index, { xp: Number(e.target.value) })} /></label><label>{t.target}<input type="number" min={1} max={1000000000} step={1} required value={row.target} onChange={e => edit(index, { target: Number(e.target.value) })} /></label>
          <label>{t.rule}<select value={row.rule} onChange={e => edit(index, { rule: e.target.value as AchievementDefinition["rule"] })}><option value="GAME_EVENT">{t.gameEvent}</option><option value="PLAYTIME">{t.playtimeRule}</option></select></label></div>
        <label className="checkbox-row"><input type="checkbox" checked={row.hidden} onChange={e => edit(index, { hidden: e.target.checked })} />{t.hiddenLabel}</label></article>)}
      {!published && <div className="draft-actions"><button type="button" className="button secondary" disabled={draft.length >= 100} onClick={() => setDraft(rows => [...rows, { key: "", title: "", description: "", xp: 100, target: 1, rule: "GAME_EVENT", hidden: false }])}><Plus size={18} />{t.add}</button><button className="button primary" disabled={!dirty || !draft.length || total > 1000}>{busy ? t.loading : t.save}</button></div>}
    </fieldset></form>
    {!published && <div className="achievement-publish"><p>{t.budget} {t.immutable}</p><button className="button primary" disabled={busy || dirty || total !== 1000} onClick={() => setConfirm("publish")}>{t.publish}</button></div>}
    {saved && <p role="status">{t.saved}</p>}{error !== undefined && <p className="notice error" role="alert">{progressionError(error, locale)} <button className="text-link" onClick={() => { if (!dirty || window.confirm(t.discardConfirm)) reload(); }}>{t.refresh}</button></p>}
    <section className="game-server-settings"><h3>{t.serverKey}</h3><p>{catalog.serverKeyConfigured ? t.configured : t.notConfigured}</p><p className="muted">{t.keyWarning}</p>
      <div className="draft-actions"><button className="button secondary" disabled={busy || dirty} onClick={() => setConfirm("key")}>{t.rotateKey}</button><button className="button secondary" disabled={busy || dirty || !catalog.serverKeyConfigured} onClick={() => setConfirm("revoke")}>{t.revokeKey}</button><button className="button ghost" disabled={busy || dirty} onClick={() => void mutate("enabled")}>{catalog.enabled ? t.pause : t.resume}</button></div>
      {secret && <div className="server-secret"><label>{t.serverKey}<input type="password" readOnly autoComplete="off" value={secret} /></label><button className="button secondary" onClick={() => void navigator.clipboard.writeText(secret).then(() => setCopied(true)).catch(e => setError(e))}>{copied ? t.copied : t.copy}</button><button className="text-link" onClick={() => setSecret(undefined)}>{t.clearSecret}</button></div>}
    </section>
    <StudioDialog open={confirm !== null} title={confirm === "publish" ? t.publishConfirm : confirm === "revoke" ? t.revokeConfirm : t.keyConfirm} description={confirm === "publish" ? t.immutable : t.keyWarning} closeLabel={t.close} onClose={() => { if (!busy) setConfirm(null); }}>
      <div className="draft-actions"><button className="button secondary" disabled={busy} onClick={() => setConfirm(null)}>{t.cancel}</button><button className="button primary" disabled={busy} onClick={() => { if (confirm) void mutate(confirm); }}>{busy ? t.loading : confirm === "publish" ? t.publish : confirm === "revoke" ? t.revokeKey : t.rotateKey}</button></div>
    </StudioDialog>
  </div>;
}
