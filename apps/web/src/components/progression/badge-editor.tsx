"use client";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { progressionWords } from "@/lib/progression-i18n";
import { progressionError } from "@/lib/progression";
import { BadgeCollection } from "./profile-progression";
import { ActivePlaySessions } from "./game-progression";

export function BadgeEditor({ userId, locale, selected, disabled, save }: { userId: string; locale: Locale; selected: string | null; disabled: boolean; save: (id: string | null) => Promise<unknown> }) {
  const t = progressionWords(locale), [error, setError] = useState<unknown>(), [saved, setSaved] = useState(false);
  async function choose(id: string | null) { setError(undefined); setSaved(false); try { await save(id); setSaved(true); } catch (e) { setError(e); } }
  return <section className="profile-panel"><h2>{t.featuredBadge}</h2><p>{t.badgeHelp}</p><BadgeCollection userId={userId} viewerId={userId} locale={locale} visible selected={selected} choose={id => void choose(id)} disabled={disabled} />
    {selected && <button className="text-link" disabled={disabled} onClick={() => void choose(null)}>{t.removeBadge}</button>}
    {error !== undefined && <p role="alert">{progressionError(error, locale)}</p>}{saved && <p role="status">{t.saved}</p>}
    <details className="progression-rules"><summary>{t.progression}</summary><p>{t.rules}</p></details><ActivePlaySessions userId={userId} locale={locale} /></section>;
}
