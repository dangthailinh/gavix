"use client";
import { useState } from "react";
import { LockKeyhole, Trophy } from "lucide-react";
import { useResource } from "@/lib/use-resource";
import { progressionWords } from "@/lib/progression-i18n";
import { progressionError, type GameAchievement } from "@/lib/progression";
import type { Locale } from "@/lib/i18n";

export function AchievementList({ gameId, userId, viewerId, locale }: { gameId: string; userId?: string; viewerId: string; locale: Locale }) {
  const t = progressionWords(locale), [filter, setFilter] = useState("all");
  const data = useResource<GameAchievement[]>(userId ? `/profiles/${userId}/progression/games/${gameId}/achievements` : `/games/${gameId}/achievements`, viewerId);
  const items = data.data?.filter(item => filter === "all" || (filter === "unlocked" ? item.unlocked : !item.unlocked));
  return <div className="achievement-detail">
    <div className="achievement-toolbar"><h3>{t.achievements}</h3>{userId && <label>{t.progress}<select value={filter} onChange={e => setFilter(e.target.value)}>{["all", "unlocked", "locked"].map(value => <option key={value} value={value}>{t[value as "all" | "unlocked" | "locked"]}</option>)}</select></label>}</div>
    {!data.data && !data.error && <p role="status">{t.loading}</p>}
    {data.error && <p role="alert">{progressionError(data.error, locale)} <button className="text-link" onClick={data.reload}>{t.retry}</button></p>}
    {data.data?.length === 0 && <p className="muted">{t.noAchievements}</p>}
    {!!data.data?.length && !items?.length && <p className="muted">{t.noMatches}</p>}
    <ul className="achievement-list">{items?.map(item => <li key={item.id} className={item.unlocked ? "is-unlocked" : "is-locked"}>
      <span className={`achievement-medal tier-${item.tier.toLowerCase()}`} aria-hidden>{item.hidden ? <LockKeyhole size={24} /> : <Trophy size={26} />}</span>
      <div className="achievement-description"><h4>{item.title ?? t.hidden}</h4><p>{item.description ?? t.hiddenHelp}</p>
        {!item.hidden && userId && !item.unlocked && item.target !== null && <><progress aria-label={t.progress} max={item.target} value={item.value ?? 0} /><small>{item.value ?? 0} / {item.target}</small></>}
        {item.unlockedAt && <small>{t.unlocked} · {new Date(item.unlockedAt).toLocaleDateString(locale)}</small>}</div>
      <span className="achievement-xp">{item.xp} XP<small>{item.unlocked ? t.unlocked : t.locked}</small></span>
    </li>)}</ul>
  </div>;
}
