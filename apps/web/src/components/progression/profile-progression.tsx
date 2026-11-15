"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import { Award, Clock3, Gamepad2, LockKeyhole, Trophy } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { useCursorPage } from "@/lib/use-cursor-page";
import { playtime, progressionError, type ProgressionSummary, type GameProgress, type ProgressionBadge } from "@/lib/progression";
import { progressionWords } from "@/lib/progression-i18n";
import { AchievementList } from "./achievement-list";

export function ProgressionOverview({ summary, locale }: { summary: ProgressionSummary | null; locale: Locale }) {
  const t = progressionWords(locale);
  if (!summary) return <div className="progression-private"><LockKeyhole size={20} /><p>{t.private}</p></div>;
  return <section className="progression-overview" aria-label={t.progression}>
    {summary.progressionVisible && <><div className="progression-level"><span className="level-ring">{summary.level}</span><div><span>{t.level} {summary.level}</span><strong>{(summary.xp ?? 0).toLocaleString(locale)} XP</strong><progress aria-label={t.nextLevel} value={(summary.xp ?? 0) - (summary.levelStartXp ?? 0)} max={1000} /><small>{(summary.nextLevelXp ?? 0) - (summary.xp ?? 0)} {t.nextLevel}</small></div></div>
      <div className="progression-metric"><Trophy size={21} /><strong>{summary.unlockedAchievements}</strong><span>{t.unlocked}</span></div><div className="progression-metric"><Award size={21} /><strong>{summary.completedGames}</strong><span>{t.completed}</span></div></>}
    {summary.playtimeVisible && <div className="progression-metric"><Clock3 size={21} /><strong>{playtime(summary.playedSeconds ?? 0, locale)}</strong><span>{t.played}</span><small>{playtime(summary.recentPlayedSeconds ?? 0, locale)} · {t.recent}</small></div>}
  </section>;
}
export function ProfileProgression({ userId, viewerId, summary, locale, preview = false }: { userId: string; viewerId: string; summary: ProgressionSummary | null; locale: Locale; preview?: boolean }) {
  const t = progressionWords(locale), page = useCursorPage<GameProgress>(summary ? `/profiles/${userId}/progression/games` : null, viewerId, preview ? 3 : 20);
  if (!summary) return <ProgressionOverview summary={null} locale={locale} />;
  return <div className="profile-progress-games">
    {page.loading && <p role="status">{t.loading}</p>}{page.error && <p role="alert">{progressionError(page.error, locale)} <button className="text-link" onClick={page.retry}>{t.retry}</button></p>}
    {page.data?.items.length === 0 && <div className="profile-empty"><Gamepad2 size={32} /><p>{t.noProgress}</p><small>{t.emptyHelp}</small></div>}
    {page.data?.items.map(game => <ProgressGameRow key={game.gameId} game={game} userId={userId} viewerId={viewerId} locale={locale} />)}
    {!preview && page.data?.nextCursor && <button className="button secondary" disabled={page.loading} onClick={page.more}>{t.more}</button>}
  </div>;
}
function ProgressGameRow({ game, userId, viewerId, locale }: { game: GameProgress; userId: string; viewerId: string; locale: Locale }) {
  const t = progressionWords(locale), [expanded, setExpanded] = useState(false);
  return <article className="progress-game"><div className="progress-game-heading"><Link className="progress-game-cover" href={`/${locale}/games/${game.gameId}`}>{game.coverUrl ? <img src={game.coverUrl} alt="" loading="lazy" /> : <Gamepad2 size={32} />}</Link>
    <div><Link href={`/${locale}/games/${game.gameId}`}><h3>{game.title}</h3></Link><span>{game.platform}</span></div>
    {game.playedSeconds !== null && <div className="progress-game-time"><strong>{playtime(game.playedSeconds, locale)}</strong><small>{game.lastPlayedAt ? `${t.lastPlayed} ${new Date(game.lastPlayedAt).toLocaleDateString(locale)}` : t.noProgress}</small><small>{playtime(game.recentPlayedSeconds ?? 0, locale)} · {t.recent}</small></div>}</div>
    {game.totalAchievements !== null && <div className="progress-game-bar"><Trophy size={18} /><div><span>{game.unlockedAchievements} / {game.totalAchievements} {t.achievements}</span><progress aria-label={`${game.title} — ${t.progress}`} max={game.totalAchievements || 1} value={game.unlockedAchievements ?? 0} /></div><span>{game.earnedXp} / {game.totalXp} XP</span>
      <button className="text-link" aria-expanded={expanded} onClick={() => setExpanded(v => !v)}>{expanded ? t.close : t.detail}</button></div>}
    {expanded && <AchievementList gameId={game.gameId} userId={userId} viewerId={viewerId} locale={locale} />}
  </article>;
}
export function BadgeCollection({ userId, viewerId, locale, visible, selected, choose, disabled = false }: { userId: string; viewerId: string; locale: Locale; visible: boolean; selected?: string | null; choose?: (id: string | null) => void; disabled?: boolean }) {
  const t = progressionWords(locale), page = useCursorPage<ProgressionBadge>(visible ? `/profiles/${userId}/badges` : null, viewerId);
  if (!visible) return <ProgressionOverview summary={null} locale={locale} />;
  return <div className="badge-collection">{page.loading && <p role="status">{t.loading}</p>}{page.error && <p role="alert">{progressionError(page.error, locale)} <button onClick={page.retry}>{t.retry}</button></p>}
    {page.data?.items.length === 0 && <p className="profile-empty">{t.noBadges}</p>}
    <div className="badge-grid">{page.data?.items.map(badge => <article className="earned-badge" key={badge.id}><Award size={46} aria-hidden /><h3>{badge.gameTitle}</h3><p>{t.completion}</p><strong>+{badge.xp} XP</strong><time dateTime={badge.earnedAt}>{new Date(badge.earnedAt).toLocaleDateString(locale)}</time>
      {choose ? <button className="button secondary" disabled={disabled} aria-pressed={selected === badge.id} onClick={() => choose(selected === badge.id ? null : badge.id)}>{selected === badge.id ? t.removeBadge : t.chooseBadge}</button> : <Link className="text-link" href={`/${locale}/games/${badge.gameId}`}>{t.viewGame} →</Link>}</article>)}</div>
    {page.data?.nextCursor && <button className="button secondary" disabled={page.loading} onClick={page.more}>{t.more}</button>}
  </div>;
}
