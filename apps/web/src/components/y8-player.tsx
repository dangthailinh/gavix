"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, Play, Square } from "lucide-react";
import { y8EmbedUrl, y8Permissions, y8Sandbox, type Y8Game } from "@/lib/y8-demo";
import { y8Words } from "@/lib/y8-i18n";
import type { Locale } from "@/lib/i18n";
import { DemoGameImage } from "./demo-game-image";

export function Y8Player({ game, locale }: { game: Y8Game; locale: Locale }) {
  const t = y8Words(locale);
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState<"waiting" | "loaded" | "slow">("waiting");
  const [fullscreenError, setFullscreenError] = useState(false);
  const [scale, setScale] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const embed = y8EmbedUrl(game.id);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / game.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [game.width]);
  useEffect(() => {
    if (!active || status !== "waiting") return;
    const timer = window.setTimeout(() => setStatus("slow"), 25_000);
    return () => window.clearTimeout(timer);
  }, [active, status]);
  useEffect(() => {
    if (!active && returnFocus.current) {
      start.current?.focus();
      returnFocus.current = false;
    }
  }, [active]);

  function stop() {
    returnFocus.current = true;
    setActive(false); // Unmount, rather than hiding an executing third-party frame.
    setStatus("waiting");
  }
  async function fullscreen() {
    try { await player.current?.requestFullscreen(); setFullscreenError(false); }
    catch { setFullscreenError(true); }
  }

  return <div className="y8-player" ref={player}>
    <div className="y8-player-tools">
      <span>{game.title} <small>Y8</small></span>
      <div>{active && <button className="button secondary" onClick={stop}><Square size={15} />{t.stop}</button>}
        <button className="button secondary" onClick={fullscreen}><Maximize2 size={15} />{t.fullscreen}</button></div>
    </div>
    <div className="y8-stage" ref={stage} style={{ maxWidth: `min(${game.width}px, calc(75dvh * ${game.width / game.height}))`, aspectRatio: `${game.width} / ${game.height}` }}>
      {active && embed ? <iframe src={embed} title={`${game.title} — Y8`} sandbox={y8Sandbox}
        allow={y8Permissions} referrerPolicy="no-referrer" onLoad={() => setStatus("loaded")}
        onError={() => setStatus("slow")}
        style={{ width: game.width, height: game.height, transform: `scale(${scale})` }} />
        : <div className="y8-player-cover"><DemoGameImage src={game.thumbnail} alt="" sizes="800px" eager fallback={t.imageUnavailable} />
          <div><span className="demo-badge">{t.badge}</span><h2>{game.title}</h2>
            <button ref={start} className="button primary" disabled={!embed} onClick={() => { setStatus("waiting"); setActive(true); }}>
              <Play size={18} />{t.play}</button></div></div>}
    </div>
    {active && <p className="y8-player-status" role="status">{t[status]}</p>}
    {!embed && <p role="alert">{t.unavailable}</p>}
    {fullscreenError && <p role="status">{t.fullscreenError}</p>}
    <p className="y8-player-note">{active ? t.help : t.privacy}</p>
    <a className="text-link" href={game.sourceUrl} target="_blank" rel="noopener noreferrer">{t.provider} ↗</a>
  </div>;
}
