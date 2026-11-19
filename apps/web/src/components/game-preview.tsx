"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Eye } from "lucide-react";
import type { DemoGame } from "@/lib/demo-games";
import type { Locale } from "@/lib/i18n";
import { previewCanAutoplay } from "@/lib/game-preview";
import { previewWords } from "@/lib/preview-i18n";
import { GamePreviewPanel, type PreviewSelection, type BasicPreview } from "./game-preview-panel";

type PreviewActions = { activeId?: string; show: (entry: PreviewSelection) => void; leave: () => void; close: () => void };
const PreviewContext = createContext<PreviewActions | null>(null);

export function GamePreviewProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [active, setActive] = useState<PreviewSelection>();
  const current = useRef<PreviewSelection | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const panel = useRef<HTMLDivElement>(null);
  const keepOpen = useCallback(() => clearTimeout(timer.current), []);
  const close = useCallback((restore = false) => {
    clearTimeout(timer.current);
    const previous = current.current;
    current.current = undefined;
    setActive(undefined);
    if (restore && previous && (previous.manual || panel.current?.contains(document.activeElement))) previous.button?.focus({ preventScroll: true });
  }, []);
  const show = useCallback((entry: PreviewSelection) => {
    clearTimeout(timer.current);
    if (!entry.manual && current.current?.manual) return;
    const open = () => { current.current = entry; setActive(entry); };
    if (entry.manual) open(); else timer.current = setTimeout(open, 280);
  }, []);
  const leave = useCallback(() => {
    clearTimeout(timer.current);
    if (current.current?.manual || panel.current?.contains(document.activeElement)) return;
    timer.current = setTimeout(() => close(), 180);
  }, [close]);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close(true); };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target) && !current.current?.anchor.contains(event.target)) close();
    };
    const scroll = (event: Event) => { if (!(event.target instanceof Node) || !panel.current?.contains(event.target)) close(); };
    const hidden = () => { if (document.hidden) close(); };
    const resize = () => close();
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", resize);
    };
  }, [close]);

  return <PreviewContext.Provider value={{ activeId: active?.id, show, leave, close }}>
    {children}
    {active && createPortal(<GamePreviewPanel key={active.id} entry={active} locale={locale} panelRef={panel}
      keepOpen={keepOpen} leave={leave} close={close} />, document.body)}
  </PreviewContext.Provider>;
}

export function GamePreviewCard({ game, locale, className, children, label }: {
  game: DemoGame; locale: Locale; className: string; children: ReactNode; label?: string;
}) {
  return <PreviewTrigger game={game} locale={locale}>
    <Link className={className} href={`/${locale}/demo/${game.id}`} aria-label={label}>{children}</Link>
  </PreviewTrigger>;
}

export function PreviewTrigger({ game, locale, children, className = "" }: {
  game: DemoGame | BasicPreview; locale: Locale; children: ReactNode; className?: string;
}) {
  const preview = useContext(PreviewContext);
  const anchor = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null);
  const id = useId();
  function show(manual: boolean) {
    if (!anchor.current) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const autoplay = previewCanAutoplay({ reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      saveData: connection?.saveData === true, finePointer: matchMedia("(hover: hover) and (pointer: fine)").matches });
    preview?.show({ id, game, anchor: anchor.current, button: button.current, manual, autoplay: autoplay && !manual });
  }
  return <div ref={anchor} className={`game-preview-trigger ${className}`} onPointerEnter={(event) => {
    if (event.pointerType === "mouse" && matchMedia("(hover: hover)").matches) show(false);
  }} onPointerLeave={() => preview?.leave()}>
    {children}
    <button ref={button} className="game-preview-trigger-button" type="button" aria-label={`${previewWords(locale).quickView}: ${game.title}`}
      aria-haspopup="dialog" aria-expanded={preview?.activeId === id} aria-controls={preview?.activeId === id ? "game-quick-preview" : undefined}
      onClick={() => show(true)}><Eye size={16} /></button>
  </div>;
}
