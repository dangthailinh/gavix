"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { api } from "@/lib/api";
import { safePlayUrl } from "@/lib/game-origin";
import { communityWords } from "@/lib/community-i18n";
import type { Locale } from "@/lib/i18n";
import { PlayerToolbar } from "./player-toolbar";
import { PlayTracking } from "./progression/play-tracking";

export function GamePlayer({ locale, title, release, url, origin, entry, gameId }: { locale: Locale; title: string; release: string; url: string | null; origin: string | null; entry?:string|null; gameId?: string }) {
  const t = communityWords(locale), source = safePlayUrl(url, origin, release, entry);
  const [playing, setPlaying] = useState(false), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const attempt = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const abort = new AbortController();
    const check = () => void api(`/play-access/${release}`, { signal: abort.signal }).catch(() => { if (!abort.signal.aborted) { setPlaying(false); setFailed(true); } });
    const timer = setInterval(check, 30000);
    window.addEventListener("focus", check);
    return () => { abort.abort(); clearInterval(timer); window.removeEventListener("focus", check); };
  }, [playing, release]);
  useEffect(() => () => { attempt.current++; }, []);
  async function start() {
    if (!source || source.startsWith(window.location.origin + "/")) { setFailed(true); return; }
    const id = ++attempt.current; setBusy(true); setFailed(false);
    try {
      await api(`/play-access/${release}`);
      const response = await fetch(source, { method: "HEAD", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", cache: "no-store", signal: AbortSignal.timeout(10000) });
      if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) throw new Error("GAME_HOST_UNAVAILABLE");
      if (attempt.current === id) setPlaying(true);
    }
    catch { if (attempt.current === id) setFailed(true); }
    finally { if (attempt.current === id) setBusy(false); }
  }
  return <section className="game-player" aria-label={t.play}>
    <div className="immersive-player community-game-surface" data-playing={playing} ref={container}>
      <div className="player-viewport">
        {playing && source ? <iframe src={source} title={title} sandbox="allow-scripts" referrerPolicy="no-referrer" allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'" />
          : <div className="player-start"><Play size={42} /><p>{t.playHelp}</p><button className="button primary" disabled={busy || !source} onClick={() => void start()}>{busy ? t.loading : t.play}</button></div>}
      </div>
      <PlayerToolbar area={container} locale={locale} title={title} playable={playing}>
        {playing && <button className="button secondary" onClick={() => { attempt.current++; setPlaying(false); }}><Square size={16} />{t.stop}</button>}
      </PlayerToolbar>
    </div>
    {(!source || failed) && <p role="alert" className="notice error">{t.playError}</p>}
    {playing && gameId && <PlayTracking gameId={gameId} locale={locale} />}
  </section>;
}
