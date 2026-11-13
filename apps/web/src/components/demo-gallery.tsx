"use client";

import { useState } from "react";
import type { DemoGame } from "@/lib/demo-games";
import type { Locale } from "@/lib/i18n";
import { demoWords } from "@/lib/demo-i18n";
import { DemoGameImage } from "./demo-game-image";

export function DemoGallery({ game, locale }: { game: DemoGame; locale: Locale }) {
  const [selected, setSelected] = useState(0);
  const t = demoWords(locale);
  const images = game.screenshots.length ? game.screenshots : [game.thumbnail];
  return <div className="demo-gallery">
    <DemoGameImage key={images[selected]} src={images[selected]} alt={`${game.title} — ${t.screenshot} ${selected + 1}`}
      sizes="(max-width: 900px) 100vw, 760px" eager fallback={t.imageUnavailable} />
    <div className="demo-gallery-thumbs">{images.map((src, index) => <button key={src}
      aria-label={`${t.screenshotSelect} ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)}>
      <DemoGameImage src={src} alt="" sizes="180px" fallback={t.imageUnavailable} />
    </button>)}</div>
  </div>;
}
