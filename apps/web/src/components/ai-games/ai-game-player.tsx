"use client";
import { useEffect, useRef, useState } from "react";
import { Maximize2, Play, RotateCw, Square } from "lucide-react";
import { api } from "@/lib/api";
import { aiEmbedUrl, aiGamePermissions, aiSandboxFor, canPlayAi, isAiFrameViolation, validAiPolicy, type AiGame, type AiGamePolicy } from "@/lib/ai-games";
import { aiPlayNote, aiWords } from "@/lib/ai-games-i18n";
import type { Locale } from "@/lib/i18n";
import { AiGameImage } from "./ai-game-image";

export function AiGamePlayer({ game, locale }: { game: AiGame; locale: Locale }) {
  const t = aiWords(locale);
  const playable = canPlayAi(game);
  const embedUrl = aiEmbedUrl(game);
  const playNote = aiPlayNote(game, locale);
  const [active, setActive] = useState(false);
  const [frame, setFrame] = useState(0);
  const [status, setStatus] = useState<"opening" | "frameOpened" | "slow">("opening");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const player = useRef<HTMLIFrameElement>(null);
  const request = useRef(0);
  const endpoint = `/ai-games/${game.id}/embed-policy`;
  useEffect(() => () => { request.current++; }, []);
  useEffect(() => {
    function blocked(event: SecurityPolicyViolationEvent) {
      if (!player.current || !isAiFrameViolation(event, game.embedOrigins)) return;
      request.current++; setBusy(false); setActive(false); setError(t.frameBlocked);
    }
    document.addEventListener("securitypolicyviolation", blocked);
    return () => document.removeEventListener("securitypolicyviolation", blocked);
  }, [game.embedOrigins, t.frameBlocked]);
  useEffect(() => {
    if (!active && error === t.frameBlocked) play.current?.focus();
  }, [active, error, t.frameBlocked]);
  useEffect(() => {
    if (!active) return;
    let alive = true;
    async function validate() {
      try {
        const p = await api<AiGamePolicy>(endpoint);
        if (!validAiPolicy(p, window.location.hostname) || p.playUrl !== embedUrl || p.origins.some(o => !game.embedOrigins.includes(o))) throw new Error("changed");
      } catch { if (alive) { setActive(false); setError(t.unavailable); } }
    }
    const timer = setInterval(() => void validate(), 30_000);
    const focus = () => void validate();
    window.addEventListener("focus", focus);
    return () => { alive = false; clearInterval(timer); window.removeEventListener("focus", focus); };
  }, [active, endpoint, embedUrl, game.embedOrigins, t.unavailable]);
  useEffect(() => {
    if (!active || status !== "opening") return;
    const timer = setTimeout(() => setStatus("slow"), 25_000);
    return () => clearTimeout(timer);
  }, [active, status, frame]);
  async function start() {
    const token = ++request.current;
    setBusy(true); setError(""); setActive(false);
    try {
      const p = await api<AiGamePolicy>(endpoint);
      if (!validAiPolicy(p, window.location.hostname) || p.playUrl !== embedUrl || p.origins.some(o => !game.embedOrigins.includes(o))) throw new Error("policy");
      if (token !== request.current) return;
      setStatus("opening"); setFrame(v => v + 1); setActive(true);
    } catch { if (token === request.current) setError(t.pendingPolicy); }
    finally { if (token === request.current) setBusy(false); }
  }
  function stop() { request.current++; setBusy(false); setActive(false); requestAnimationFrame(() => play.current?.focus()); }
  function opened() {
    setStatus("frameOpened");
    // The Play button unmounts when the frame opens. Give keyboard games focus,
    // but do not take it back from a control the player has since selected.
    if (document.activeElement === document.body) player.current?.focus();
  }
  async function fullscreen() { try { await area.current?.requestFullscreen(); } catch { setError(t.fullscreenError); } }
  return <div className={`ai-player${playable ? "" : " ai-player-unavailable"}`} ref={area}>
    <div className="ai-player-tools"><strong>{game.title}</strong><div className="ai-actions">
      {active && <><button className="button secondary" onClick={stop}><Square size={16} />{t.stop}</button><button className="button secondary" onClick={() => void start()}><RotateCw size={16} />{t.retry}</button></>}
      {playable && <button className="button secondary" onClick={() => void fullscreen()}><Maximize2 size={16} />{t.fullscreen}</button>}
    </div></div>
    <div className="ai-player-stage">
      {active ? <iframe ref={player} key={frame} src={embedUrl} title={game.title} sandbox={aiSandboxFor(game)} allow={aiGamePermissions} referrerPolicy="no-referrer"
        onLoad={opened} /> : <div className="ai-player-cover"><AiGameImage src={game.thumbnailUrl} fallback={t.imageUnavailable} eager />
          {playable ? <button ref={play} className="button primary" disabled={busy} onClick={() => void start()}><Play size={20} />{busy ? t.loading : t.play}</button>
            : <div className="ai-player-message"><p>{playNote || t.unavailable}</p><a className="button secondary" href="">{t.reload}</a></div>}</div>}
    </div>
    <div className="ai-player-footer"><p role="status">{active ? t[status] : playable ? t.privacy : t.sourceOnly}</p><a className="button secondary" href={game.playUrl} target="_blank" rel="noopener noreferrer">{t.external}</a></div>
    {playable && playNote && <p className="ai-player-hint">{playNote}</p>}
    {active && <p className="ai-player-hint">{t.controlsHint}</p>}
    {error && <p className="ai-error" role="alert">{error} <a href="" className="text-link">{t.reload}</a></p>}
  </div>;
}
