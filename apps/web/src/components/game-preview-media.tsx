"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, VolumeX } from "lucide-react";
import type { DemoGame } from "@/lib/demo-games";
import { demoPreviewVideos } from "@/lib/game-preview";
import { demoWords } from "@/lib/demo-i18n";
import { previewWords } from "@/lib/preview-i18n";
import type { Locale } from "@/lib/i18n";
import { DemoGameImage } from "./demo-game-image";

export function GamePreviewMedia({ game, locale, autoplay }: { game: DemoGame; locale: Locale; autoplay: boolean }) {
  const t = previewWords(locale), video = demoPreviewVideos[game.id];
  const ref = useRef<HTMLVideoElement>(null);
  const [requested, setRequested] = useState(autoplay);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || !video || !requested || failed) return;
    let cancelled = false;
    // React Strict Mode replays effects after cleanup; restore the source before play.
    element.src = video.src;
    void element.play().catch(() => { if (!cancelled) setPlaying(false); });
    return () => {
      cancelled = true;
      element.pause();
      element.removeAttribute("src");
      element.load();
    };
  }, [requested, failed, video]);

  function toggle() {
    if (!requested) { setRequested(true); return; }
    const element = ref.current;
    if (!element) return;
    if (element.paused) void element.play().catch(() => setPlaying(false));
    else element.pause();
  }

  return <div className="game-preview-media">
    <DemoGameImage src={game.screenshots[0] ?? game.thumbnail} alt={game.title} sizes="360px" fallback={demoWords(locale).imageUnavailable} />
    {video && !failed && <video ref={ref} src={requested ? video.src : undefined} preload="none" muted playsInline loop
      aria-hidden="true" className={ready ? "is-ready" : ""} disablePictureInPicture
      onPlaying={() => { setPlaying(true); setReady(true); }} onPause={() => setPlaying(false)}
      onError={() => { if (requested) setFailed(true); }} />}
    <div className="game-preview-media-bar"><span>{video && !failed ? <><VolumeX size={13} />{t.muted}</> : t.still}</span>
      {video && !failed && <button type="button" onClick={toggle} aria-label={playing ? t.pause : t.play}>
        {playing ? <Pause size={15} /> : <Play size={15} />}
      </button>}
    </div>
    {failed && <p className="game-preview-media-error" role="status">{t.unavailable}</p>}
  </div>;
}
