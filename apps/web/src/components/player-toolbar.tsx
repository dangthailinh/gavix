"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { playerWords } from "@/lib/player-i18n";
import type { Locale } from "@/lib/i18n";

export function PlayerToolbar({ area, locale, title, playable, children }: {
  area: RefObject<HTMLDivElement | null>; locale: Locale; title: ReactNode; playable: boolean;
  children: ReactNode;
}) {
  const t = playerWords(locale);
  const id = useId();
  const [fullscreen, setFullscreen] = useState(false);
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const controls = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function changed() {
      clearTimeout(timer.current);
      setFailed(false);
      setFullscreen(document.fullscreenElement === area.current);
      setShown(false);
    }
    document.addEventListener("fullscreenchange", changed);
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      clearTimeout(timer.current);
    };
  }, [area]);

  function reveal() {
    if (!fullscreen) return;
    clearTimeout(timer.current);
    setShown(true);
    timer.current = setTimeout(() => {
      if (!controls.current?.querySelector(":focus-visible")) setShown(false);
    }, 3000);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === area.current) await document.exitFullscreen();
      else await area.current?.requestFullscreen();
    } catch { setFailed(true); }
  }

  return <div className="player-chrome" data-shown={shown}>
    <button className="player-toolbar-handle" type="button" aria-label={t.showControls}
      aria-controls={id} aria-expanded={shown} onPointerDown={reveal} onClick={reveal} />
    <div className="player-toolbar" id={id} ref={controls}
      onPointerMove={shown ? reveal : undefined} onPointerDown={shown ? reveal : undefined}
      onBlur={shown ? reveal : undefined}>
      <strong>{title}</strong><div className="player-toolbar-actions">
        {children}
        {(playable || fullscreen) && <button className="button secondary" onClick={() => void toggleFullscreen()}>
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {fullscreen ? t.exitFullscreen : t.fullscreen}
        </button>}
      </div>
      {failed && <p role="alert">{t.fullscreenError}</p>}
    </div>
  </div>;
}
