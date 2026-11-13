"use client";

import { communityWords } from "@/lib/community-i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, Upload } from "lucide-react";
import { api, ApiError, type Account } from "@/lib/api";
import { type Locale, words } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import { fileSha256, uploadToDrive, type GameRelease, type ReleasePage, type StorageConfig, type UploadTicket, type CreateRelease } from "@/lib/drive-upload";
import { AccountGate } from "./account";

export function DriveStudio({ locale }: { locale: Locale }) {
  const t = driveWords(locale);
  const [config, setConfig] = useState<StorageConfig>();
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => { setFailed(false); void api<StorageConfig>("/storage/config").then(setConfig).catch(() => setFailed(true)); }, []);
  useEffect(() => { const controller = new AbortController(); void api<StorageConfig>("/storage/config", { signal: controller.signal }).then(setConfig).catch(() => { if (!controller.signal.aborted) setFailed(true); }); return () => controller.abort(); }, []);
  return <section className="content-width drive-studio">
    <div className="page-heading"><span className="eyebrow"><Download size={16} /> CREATOR STUDIO</span><h1>{t.title}</h1><p>{t.intro}</p></div>
    {failed ? <div className="notice error" role="alert">{t.error}<button className="button secondary" onClick={load}>{t.refresh}</button></div>
      : !config ? <p role="status">{words(locale).loading}</p>
        : !config.enabled ? <div className="notice"><p>{t.disabled}</p></div>
          : <><p className="notice">{t.explain}</p>{!config.scanEnabled && <p className="notice">{t.scanOff}</p>}
            <AccountGate locale={locale}>{(user) => <CreatorBuilds key={user.id} user={user} locale={locale} html5={config.html5Enabled} />}</AccountGate></>}
  </section>;
}

function CreatorBuilds({ user, locale, html5 }: { user: Account; locale: Locale; html5: boolean }) {
  const t = driveWords(locale), common = words(locale);
  const [builds, setBuilds] = useState<ReleasePage>();
  const [page, setPage] = useState(0);
  const [file, setFile] = useState<File>();
  const [target, setTarget] = useState<GameRelease>();
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const pendingRequest = useRef<{ fingerprint: string; id: string } | null>(null);
  const allowed = user.emailVerified && (user.roles.includes("CREATOR") || user.roles.includes("ADMIN"));
  const refresh = useCallback(async () => { const data = await api<ReleasePage>(`/creator/game-builds?page=${page}`); setBuilds(data); }, [page]);
  useEffect(() => {
    const abort = new AbortController();
    void api<ReleasePage>(`/creator/game-builds?page=${page}`, { signal: abort.signal }).then(setBuilds).catch(() => { if (!abort.signal.aborted) setError(t.error); });
    return () => abort.abort();
  }, [page, t.error]);
  useEffect(() => () => controller.current?.abort(), []);
  function showError(ex: unknown) {
    const code = ex instanceof ApiError ? ex.code : ex instanceof Error ? ex.message : "";
    setError(code === "STORAGE_QUOTA_EXCEEDED" ? t.quota : ["UPLOAD_EXPIRED", "UPLOAD_NOT_RESUMABLE"].includes(code) ? t.expired : code === "FILE_HASH_MISMATCH" ? t.fileError : t.error);
  }
  async function upload(form?: FormData, resume?: GameRelease) {
    if (busy) return;
    setError(""); setMessage("");
    if (!file || !file.name.toLowerCase().endsWith(".zip") || file.size === 0 || file.size > 104857600) { setError(t.fileError); return; }
    const abort = new AbortController(); controller.current = abort;
    setBusy(true); setProgress(0); setMessage(t.preparing);
    try {
      let ticket: UploadTicket;
      if (resume) ticket = await api<UploadTicket>(`/creator/game-builds/${resume.id}/upload-session`);
      else {
        const payload: CreateRelease = {
          clientRequestId: crypto.randomUUID(), ...(target ? { gameId: target.gameId } : {}),
          title: String(form!.get("title")), description: String(form!.get("description")),
          category: String(form!.get("category")) as CreateRelease["category"],
          platform: String(form!.get("platform")) as CreateRelease["platform"], aiAssisted: form!.get("ai") === "on",
          versionLabel: String(form!.get("version")), fileName: file.name, bytes: file.size, sha256: await fileSha256(file),
        };
        const fingerprint = JSON.stringify({ ...payload, clientRequestId: undefined });
        if (pendingRequest.current?.fingerprint === fingerprint) payload.clientRequestId = pendingRequest.current.id;
        else pendingRequest.current = { fingerprint, id: payload.clientRequestId };
        abort.signal.throwIfAborted();
        ticket = await api<UploadTicket>("/creator/game-builds", { method: "POST", body: JSON.stringify(payload) });
      }
      await refresh();
      setMessage(t.busy);
      await uploadToDrive(ticket, file, (sent) => setProgress(Math.floor(sent / file.size * 100)), abort.signal);
      await api(`/creator/game-builds/${ticket.release.id}/complete`, { method: "POST" });
      pendingRequest.current = null;
      setMessage(t.uploaded); await refresh();
    } catch (ex) {
      if (abort.signal.aborted) setMessage(t.stopped); else { setMessage(""); showError(ex); }
      await refresh().catch(() => {});
    } finally { setBusy(false); controller.current = null; }
  }
  async function remove(build: GameRelease) {
    if (!window.confirm(t.confirmDelete)) return;
    setError(""); setBusy(true);
    try { await api(`/creator/game-builds/${build.id}`, { method: "DELETE" }); await refresh(); }
    catch (ex) { showError(ex); } finally { setBusy(false); }
  }
  return <div className="drive-workspace">
    {user.roles.some((role) => role === "ADMIN" || role === "MODERATOR") && <Link className="text-link" href={`/${locale}/moderation`}>{t.moderation}</Link>}
    {!allowed && <p className="notice">{t.access}</p>}
    {error && <p className="notice error" role="alert">{error}</p>}
    {message && <p className="notice" role="status">{message}</p>}
    {allowed && <form className="studio-panel drive-form" onSubmit={(event) => { event.preventDefault(); void upload(new FormData(event.currentTarget)); }}>
      <fieldset disabled={busy} key={target?.id ?? "new"}>
        <legend>{target ? `${t.newVersion}: ${target.title}` : t.newGame}</legend>
        {target && <button type="button" className="button ghost" onClick={() => setTarget(undefined)}>{t.newGame}</button>}
        <label>{t.titleLabel}<input name="title" required minLength={2} maxLength={80} defaultValue={target?.title} /></label>
        <label>{t.description}<textarea name="description" rows={3} required minLength={10} maxLength={2000} defaultValue={target?.description} /></label>
        <div className="drive-form-row">
          <label>{t.category}<select name="category" defaultValue={target?.category}>{(["action", "adventure", "puzzle", "casual", "simulation"] as const).map((key) => <option key={key} value={key}>{common[key]}</option>)}</select></label>
          <label>{t.platform}<select name="platform" defaultValue={target?.platform}><option value="WINDOWS">Windows</option><option value="MACOS">macOS</option><option value="LINUX">Linux</option>{html5 && <option value="HTML5">HTML5</option>}</select></label>
          <label>{t.version}<input name="version" required maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9._\-]{0,39}" placeholder="1.0.0" /></label>
        </div>
        {html5 && <p className="notice">{communityWords(locale).htmlHelp}</p>}<label className="checkbox-row"><input name="ai" type="checkbox" defaultChecked={target?.aiAssisted} />{t.ai}</label>
        <label>{t.archive}<input type="file" accept=".zip,application/zip" onChange={(event) => setFile(event.target.files?.[0])} /></label>
        <button className="button primary" type="submit" disabled={!file}><Upload size={16} />{t.submit}</button>
      </fieldset>
      {busy && <div className="upload-progress"><label htmlFor="drive-progress">{t.busy} {progress}%</label><progress id="drive-progress" value={progress} max={100} /><button type="button" className="button secondary" onClick={() => controller.current?.abort()}>{t.pause}</button></div>}
    </form>}
    <div className="section-heading"><h2>{t.own}</h2><button className="button secondary" disabled={busy} onClick={() => void refresh().catch(showError)}>{t.refresh}</button></div>
    {builds?.items.length === 0 && <p className="catalog-empty">{t.empty}</p>}
    <div className="release-list">{builds?.items.map((build) => <article className="release-row" key={build.id}>
      <div><h3>{build.title} <span className="muted">{build.versionLabel}</span></h3><p>{build.platform} · {(build.bytes / 1048576).toFixed(1)} MiB</p><span className="outline-tag">{t.status[build.state]}</span>{build.reason && <p className="release-reason">{build.reason}</p>}</div>
      <div className="release-actions">
        {allowed && build.state === "UPLOADING" && <button className="button secondary" disabled={busy || !file} onClick={() => void upload(undefined, build)}>{t.resume}</button>}
        {allowed && build.state === "PUBLISHED" && <button className="button secondary" disabled={busy} onClick={() => { setTarget(build); window.scrollTo({ top: 0, behavior: "instant" }); }}>{t.newVersion}</button>}
        {!["DELETED", "DELETE_PENDING"].includes(build.state) && <button className="button ghost" disabled={busy} onClick={() => void remove(build)}>{t.cancel}</button>}
      </div>
    </article>)}</div>
    <div className="form-actions"><button className="button ghost" disabled={page === 0 || busy} onClick={() => setPage(page - 1)}>{t.previous}</button><button className="button ghost" disabled={!builds?.hasMore || busy} onClick={() => setPage(page + 1)}>{t.next}</button></div>
  </div>;
}
