"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { aiWords } from "@/lib/ai-games-i18n";
import type { Locale } from "@/lib/i18n";

export function AiPlayerToolbar({ area, locale, title, playable, children, onError }: {
  area: RefObject<HTMLDivElement | null>; locale: Locale; title: string; playable: boolean;
  children: ReactNode; onError: () => void;
}) {
  const t = aiWords(locale);
  const id = useId();
  const [fullscreen, setFullscreen] = useState(false);
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const controls = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function changed() {
      clearTimeout(timer.current);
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
    } catch { onError(); }
  }

  return <div className="ai-player-chrome" data-shown={shown}>
    <button className="ai-toolbar-handle" type="button" aria-label={t.showControls}
      aria-controls={id} aria-expanded={shown} onPointerDown={reveal} onClick={reveal} />
    <div className="ai-player-tools" id={id} ref={controls}
      onPointerMove={shown ? reveal : undefined} onPointerDown={shown ? reveal : undefined}
      onBlur={shown ? reveal : undefined}>
      <strong>{title}</strong><div className="ai-actions">
        {children}
        {playable && <button className="button secondary" onClick={() => void toggleFullscreen()}>
          {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {fullscreen ? t.exitFullscreen : t.fullscreen}
        </button>}
      </div>
    </div>
  </div>;
}
