"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useResource } from "@/lib/use-resource";
import { progressionWords } from "@/lib/progression-i18n";
import { progressionError, type GameLinkCode, type PlaySession } from "@/lib/progression";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "../auth-provider";
import { AchievementList } from "./achievement-list";

export function GameProgression({ gameId, locale }: { gameId: string; locale: Locale }) {
  const { session } = useAuth(), t = progressionWords(locale), user = session?.user;
  return <section className="game-progression profile-panel"><h2>{t.achievements}</h2><AchievementList key={user?.id ?? "guest"} gameId={gameId} userId={user?.id} viewerId={user?.id ?? "guest"} locale={locale} />
    {user?.emailVerified && <GameLink gameId={gameId} locale={locale} />}</section>;
}
function GameLink({ gameId, locale }: { gameId: string; locale: Locale }) {
  const t = progressionWords(locale), [link, setLink] = useState<GameLinkCode>(), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>(), [copied, setCopied] = useState(false);
  useEffect(() => { if (!link) return; const timer = setTimeout(() => setLink(undefined), Math.max(0, Date.parse(link.expiresAt) - Date.now())); return () => clearTimeout(timer); }, [link]);
  async function create() { setBusy(true); setError(undefined); setCopied(false); try { setLink(await api<GameLinkCode>(`/games/${gameId}/play-link`, { method: "POST" })); } catch (e) { setError(e); } finally { setBusy(false); } }
  return <details className="game-link"><summary>{t.connectGame}</summary><p>{t.codeHelp}</p><button className="button secondary" disabled={busy} onClick={() => void create()}>{busy ? t.loading : t.createCode}</button>
    {link && <div className="game-link-code"><code>{link.code}</code><button className="button secondary" onClick={() => void navigator.clipboard.writeText(link.code).then(() => setCopied(true)).catch(e => setError(e))}>{copied ? t.copied : t.copy}</button><small>{t.expires} {new Date(link.expiresAt).toLocaleTimeString(locale)}</small></div>}
    {error !== undefined && <p role="alert">{progressionError(error, locale)}</p>}</details>;
}
export function ActivePlaySessions({ locale, userId }: { locale: Locale; userId: string }) {
  const t = progressionWords(locale), data = useResource<PlaySession[]>("/me/play-sessions", userId), [busy, setBusy] = useState(false), [error, setError] = useState<unknown>();
  async function stop(id: string) { setBusy(true); setError(undefined); try { await api(`/me/play-sessions/${id}`, { method: "DELETE" }); data.reload(); } catch (e) { setError(e); } finally { setBusy(false); } }
  return <section className="active-play-sessions"><div className="section-heading"><h3>{t.activeSessions}</h3><button className="text-link" onClick={data.reload}>{t.refresh}</button></div>
    {data.data?.length === 0 && <p className="muted">{t.noSessions}</p>}{!data.data && !data.error && <p role="status">{t.loading}</p>}
    {data.data?.map(session => <div key={session.id}><span>{session.channel} · {new Date(session.startedAt).toLocaleString(locale)}</span><button className="button secondary" disabled={busy} onClick={() => void stop(session.id)}>{t.stopSession}</button></div>)}
    {(data.error || error !== undefined) && <p role="alert">{progressionError(data.error ?? error, locale)}</p>}</section>;
}
