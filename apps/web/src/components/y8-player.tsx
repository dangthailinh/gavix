"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Play, Square } from "lucide-react";
import { y8Cover, y8EmbedUrl, y8Permissions, y8Sandbox, type Y8Game } from "@/lib/y8-demo";
import { y8Words } from "@/lib/y8-i18n";
import type { Locale } from "@/lib/i18n";
import { PlayerToolbar } from "./player-toolbar";
import { DemoGameImage } from "./demo-game-image";

export function Y8Player({ game, locale }: { game: Y8Game; locale: Locale }) {
  const t = y8Words(locale);
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState<"waiting" | "loaded" | "slow">("waiting");
  const [scale, setScale] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const embed = y8EmbedUrl(game.id);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / game.width));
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
  const dimensions = {
    "--game-width": `${game.width}px`,
    "--game-ratio": game.width / game.height,
  } as CSSProperties;

  return <div className="immersive-player y8-player" ref={player}>
    <PlayerToolbar area={player} locale={locale} title={<>{game.title} <small>Y8</small></>} playable={!!embed}>
      {active && <button className="button secondary" onClick={stop}><Square size={15} />{t.stop}</button>}
    </PlayerToolbar>
    <div className="y8-stage" ref={stage} style={dimensions}>
      {active && embed ? <iframe src={embed} title={`${game.title} — Y8`} sandbox={y8Sandbox}
        allow={y8Permissions} referrerPolicy="no-referrer" onLoad={() => setStatus("loaded")}
        onError={() => setStatus("slow")}
        style={{ width: game.width, height: game.height, transform: `scale(${scale})` }} />
        : <div className="y8-player-cover"><DemoGameImage src={y8Cover(game.id)} alt="" sizes="800px" eager fallback={t.imageUnavailable} />
          <div><span className="demo-badge">{t.badge}</span><h2>{game.title}</h2>
            <button ref={start} className="button primary" disabled={!embed} onClick={() => { setStatus("waiting"); setActive(true); }}>
              <Play size={18} />{t.play}</button></div></div>}
    </div>
    {active && <p className="y8-player-status" role="status">{t[status]}</p>}
    {!embed && <p role="alert">{t.unavailable}</p>}
    <p className="y8-player-note">{active ? t.help : t.privacy}</p>
    <a className="text-link" href={game.sourceUrl} target="_blank" rel="noopener noreferrer">{t.provider} ↗</a>
  </div>;
}
