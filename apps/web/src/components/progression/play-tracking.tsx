"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock3 } from "lucide-react";
import { PlayTracker } from "@/lib/play-tracker";
import { progressionWords } from "@/lib/progression-i18n";
import { playtime, progressionError, type PlaySession } from "@/lib/progression";
import type { Locale } from "@/lib/i18n";
import { useAuth } from "../auth-provider";

export function PlayTracking({ gameId, locale }: { gameId: string; locale: Locale }) {
  const { session } = useAuth(), user = session?.user, t = progressionWords(locale);
  if (!user?.emailVerified) return <p className="play-tracking muted"><Clock3 size={15} /><Link href={`/${locale}/account`}>{t.guestTracking}</Link></p>;
  return <Tracker key={`${gameId}:${user.id}`} gameId={gameId} locale={locale} />;
}
function Tracker({ gameId, locale }: { gameId: string; locale: Locale }) {
  const t = progressionWords(locale), [session, setSession] = useState<PlaySession>(), [error, setError] = useState<unknown>();
  useEffect(() => {
    let active = true;
    const tracker = new PlayTracker(gameId, next => { if (active) { setSession(next); setError(undefined); } }, error => { if (active) setError(error); });
    void tracker.start();
    const tick = () => tracker.heartbeat(document.hidden), timer = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => { active = false; clearInterval(timer); document.removeEventListener("visibilitychange", tick); tracker.stop(); };
  }, [gameId]);
  return <div className="play-tracking"><Clock3 size={16} /><div>{error ? <p role="alert">{t.trackingError} {progressionError(error, locale)} <Link className="text-link" href={`/${locale}/profile/settings#profile-progression`}>{t.activeSessions}</Link></p>
    : <p role="status">{session ? `${session.paused ? t.paused : t.tracking} · ${playtime(session.playedSeconds, locale)}` : t.loading}</p>}<small>{t.trackingHelp}</small></div></div>;
}
