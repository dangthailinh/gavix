"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { ArrowUpRight, X } from "lucide-react";
import type { DemoGame } from "@/lib/demo-games";
import { demoPreviewVideos, previewPosition } from "@/lib/game-preview";
import { demoWords } from "@/lib/demo-i18n";
import { previewWords } from "@/lib/preview-i18n";
import type { Locale } from "@/lib/i18n";
import { GamePreviewMedia } from "./game-preview-media";

export type BasicPreview = { title: string; href: string; description?: string; genre?: string; platform?: string };
export type PreviewSelection = { id: string; game: DemoGame | BasicPreview; anchor: HTMLElement; button: HTMLButtonElement | null; manual: boolean; autoplay: boolean };

export function GamePreviewPanel({ entry, locale, panelRef, keepOpen, leave, close }: {
  entry: PreviewSelection; locale: Locale; panelRef: RefObject<HTMLDivElement | null>;
  keepOpen: () => void; leave: () => void; close: (restore?: boolean) => void;
}) {
  const t = demoWords(locale), preview = previewWords(locale);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { game } = entry;
  const basic = "href" in game;
  const video = basic ? undefined : demoPreviewVideos[game.id];
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const position = previewPosition(entry.anchor.getBoundingClientRect(), panel.getBoundingClientRect(), { width: document.documentElement.clientWidth, height: window.innerHeight });
    panel.style.left = `${position.left}px`;
    panel.style.top = `${position.top}px`;
    if (entry.manual) closeRef.current?.focus({ preventScroll: true });
  }, [entry, panelRef]);

  return <div id="game-quick-preview" ref={panelRef} className="game-preview-panel" role="dialog" aria-modal="false"
    aria-labelledby="game-quick-preview-title" onPointerEnter={keepOpen} onPointerLeave={leave}
    onBlur={(event) => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget) && !entry.anchor.contains(event.relatedTarget)) close(); }}>
    <div className="game-preview-top"><span>{!basic && `${t.label} · `}{preview.quickView}</span>
      <button ref={closeRef} type="button" aria-label={preview.close} onClick={() => close(true)}><X size={18} /></button>
    </div>
    {basic ? <div className="game-preview-copy store-preview-copy">
      <h2 id="game-quick-preview-title">{game.title}</h2>
      {game.description && <p className="game-preview-description">{game.description}</p>}
      <dl>{game.genre && <div><dt>{t.genre}</dt><dd>{game.genre}</dd></div>}
        {game.platform && <div><dt>{t.platform}</dt><dd>{game.platform}</dd></div>}</dl>
      <div className="game-preview-footer"><Link href={game.href} onClick={() => close()}>{t.details}<ArrowUpRight size={15} /></Link></div>
    </div> : <><GamePreviewMedia game={game} locale={locale} autoplay={entry.autoplay} />
    <div className="game-preview-copy">
      <h2 id="game-quick-preview-title">{game.title}</h2>
      <p className="game-preview-date">{t.released}: {new Date(`${game.releaseDate}T00:00:00Z`).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: "UTC" })}</p>
      <p className="game-preview-description" lang="en">{game.description}</p>
      <dl><div><dt>{t.developer}</dt><dd>{game.developer}</dd></div><div><dt>{t.platform}</dt><dd>{game.platform === "browser" ? t.browser : t.windows}</dd></div></dl>
      <div className="game-preview-tags"><span>{game.genre}</span><span>{t.free}</span></div>
      <div className="game-preview-footer"><Link href={`/${locale}/demo/${game.id}`} onClick={() => close()}>{t.details}<ArrowUpRight size={15} /></Link>
        {video && <a href={video.sourceUrl} target="_blank" rel="noopener noreferrer">{preview.source}: {video.credit}</a>}
      </div>
    </div></>}
  </div>;
}
