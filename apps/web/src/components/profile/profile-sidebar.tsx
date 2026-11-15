"use client";
import Link from "next/link";
import { Activity, Award, Trophy, BookOpen, Gamepad2, Heart, LayoutGrid, LockKeyhole, MessageSquare, Settings2, Star, UsersRound } from "lucide-react";
import { sections, type ProfileSection, type PublicProfile, type ProfilePerson } from "@/lib/profile";
import { useCursorPage } from "@/lib/use-cursor-page";
import { profileWords } from "@/lib/profile-i18n";
import type { Locale } from "@/lib/i18n";
import { progressionWords } from "@/lib/progression-i18n";
import { PersonLink, ProfileFailure } from "./profile-ui";

const icons = { games: Gamepad2, library: BookOpen, reviews: Star, activity: Activity, friends: UsersRound, followers: Heart, following: UsersRound, comments: MessageSquare };
export function ProfileSidebar({ profile, locale, viewerId, selected, select }: {
  profile: PublicProfile; locale: Locale; viewerId: string; selected: ProfileSection | "overview" | "progression" | "badges"; select: (section: ProfileSection | "overview" | "progression" | "badges") => void;
}) {
  const t = profileWords(locale), p = progressionWords(locale), friends = profile.sections.friends;
  const page = useCursorPage<ProfilePerson>(friends.visible && !!friends.count ? `/profiles/${profile.id}/friends` : null, `${viewerId}:${friends.count}`, 4);
  return <aside className="profile-sidebar">
    {profile.progression?.featuredBadge && <section className="profile-featured-badge"><Award size={44} /><div><small>{p.featuredBadge}</small><strong>{profile.progression.featuredBadge.gameTitle}</strong><span>{p.completion} · 250 XP</span></div></section>}
    <nav className="profile-tabs profile-section-nav" aria-label={t.profile}>
      <button aria-pressed={selected === "overview"} onClick={() => select("overview")}><LayoutGrid size={17} /><span className="profile-nav-label">{t.overview}</span></button>
      <button aria-pressed={selected === "progression"} onClick={() => select("progression")}><Trophy size={17} /><span className="profile-nav-label">{p.progression}</span>{!profile.progression && <LockKeyhole size={13} aria-label={p.private} />}</button>
      <button aria-pressed={selected === "badges"} onClick={() => select("badges")}><Award size={17} /><span className="profile-nav-label">{p.badges}</span>{profile.progression?.progressionVisible ? <span className="profile-nav-count">{profile.progression.completedGames}</span> : <LockKeyhole size={13} aria-label={p.private} />}</button>
      {sections.map(section => { const Icon = icons[section]; const state = profile.sections[section]; return <button key={section} aria-pressed={selected === section} onClick={() => select(section)}>
        <Icon size={17} /><span className="profile-nav-label">{t[section]}</span>{state.visible ? <span className="profile-nav-count">{state.count}</span> : <LockKeyhole size={13} aria-label={t.privateSection} />}
      </button>; })}
    </nav>
    <section className="profile-side-friends"><div className="profile-side-heading"><h2>{t.friends}</h2>{friends.visible ? <span>{friends.count}</span> : <LockKeyhole size={15} />}</div>
      {!friends.visible ? <p className="profile-hint">{t.privateSection}</p> : friends.count === 0 ? <p className="profile-hint">{t.noFriends}</p> : <>
        {page.loading && <p role="status">{t.loading}</p>}{page.error && <ProfileFailure locale={locale} error={page.error} retry={page.retry} />}
        <div className="profile-friend-preview">{page.data?.items.map(item => <PersonLink key={item.user.id} user={item.user} locale={locale} />)}</div>
        <button className="profile-text-button" onClick={() => select("friends")}>{t.viewAll} →</button>
      </>}
    </section>
    {profile.viewer.owner && <div className="profile-side-owner"><Settings2 size={19} /><p>{t.ownerView}</p><Link href={`/${locale}/profile/settings`}>{t.manageProfile} →</Link></div>}
  </aside>;
}
