"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Globe2,
  Menu,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { Brand } from "./brand";
import { accountLoginHref } from "@/lib/account-auth";
import { useAuth } from "./auth-provider";
import { StudioNotifications } from "./studio-notifications";
import { ProfileNotificationLink } from "./profile/profile-notifications";
import { profileWords } from "@/lib/profile-i18n";
import { type Locale, words } from "@/lib/i18n";
import { catalogCategories } from "@/lib/catalog-query";
import { y8Categories } from "@/lib/y8-catalog";
import { y8Words } from "@/lib/y8-i18n";
import { aiWords } from "@/lib/ai-games-i18n";

export function Header({ locale }: { locale: Locale }) {
  const t = words(locale);
  const p = profileWords(locale);
  const path = usePathname();
  const { session } = useAuth();
  const [menu, setMenu] = useState(false);
  const other = locale === "vi" ? "en" : "vi";
  const links = [
    ["", t.store],
    ["/ai-games", aiWords(locale).title],
    ["/community", t.community],
    ["/library", t.library],
    ["/about", t.about],
  ];
  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && menu) {
        setMenu(false);
        event.currentTarget.querySelector<HTMLButtonElement>(".mobile-toggle")?.focus();
      }
    }}>
      <div className="header-inner">
        <Brand locale={locale} />
        <nav className="main-nav" aria-label={t.platform}>
          {links.map(([href, label]) => (
            <Link
              aria-current={path === `/${locale}${href}` ? "page" : undefined}
              href={`/${locale}${href}`}
              key={href}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="studio-link" href={`/${locale}/studio`}>
            <Plus size={16} />
            {t.studio}
          </Link>
          <Link
            className="sign-in"
            href={session?.authenticated ? `/${locale}/profile` : accountLoginHref(locale, path)}
          >
            <UserRound size={16} />
            <span>{session?.user?.displayName ?? t.login}</span>
          </Link>
          <Link
            className="language-link"
            href={path.replace(/^\/(vi|en)/, `/${other}`)}
            aria-label={`${t.language}: ${other === "vi" ? "Tiếng Việt" : "English"}`}
          >
            <Globe2 size={15} />
            {locale.toUpperCase()}
          </Link>
        </div>
        <ProfileNotificationLink locale={locale}/>
        <StudioNotifications locale={locale}/>
        <button
          className="icon-button mobile-toggle"
          onClick={() => setMenu(!menu)}
          aria-expanded={menu}
          aria-controls="mobile-navigation"
          aria-label={menu ? t.close : t.menu}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
      {menu && (
        <nav
          className="mobile-menu"
          id="mobile-navigation"
          aria-label={t.menu}
          onClick={() => setMenu(false)}
        >
          {links.map(([href, label]) => (
            <Link href={`/${locale}${href}`} key={href}
              aria-current={path === `/${locale}${href}` ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <Link href={`/${locale}/studio`}>{t.studio}</Link>
          {session?.user && <><Link href={`/${locale}/profile`}>{p.myProfile}</Link><Link href={`/${locale}/friends`}>{p.friends}</Link><Link href={`/${locale}/notifications`}>{p.notifications}</Link></>}
          {session?.user?.roles.some(role => role === "ADMIN" || role === "MODERATOR") && <Link href={`/${locale}/moderation`}>{p.moderationLink}</Link>}
          <Link
            href={session?.authenticated ? `/${locale}/account` : accountLoginHref(locale, path)}
          >
            {session?.authenticated ? t.account : t.login}
          </Link>
          <Link href={path.replace(/^\/(vi|en)/, `/${other}`)}>
            {other === "vi" ? "Tiếng Việt" : "English"}
          </Link>
        </nav>
      )}
    </header>
  );
}
export function StoreToolbar({ locale }: { locale: Locale }) {
  const t = words(locale);
  const path = usePathname();
  if (/^\/(vi|en)\/(profile|profiles|u|friends|notifications|account)(\/|$)/.test(path)) return null;
  const inY8Catalog = path === `/${locale}/demo` || path.startsWith(`/${locale}/demo/`);
  const inAiCatalog = path === `/${locale}/ai-games` || path.startsWith(`/${locale}/ai-games/`);
  const y8Base = `/${locale}/demo/html5`;
  const base = inY8Catalog ? y8Base : inAiCatalog ? `/${locale}/ai-games` : `/${locale}`;
  const y8 = y8Words(locale);
  const genres = inY8Catalog
    ? y8Categories.map((category) => ({ href: `${base}?category=${category}`, label: y8.categories[category] }))
    : catalogCategories.map((genre) => ({ href: `${base}?genre=${genre}#catalog`, label: t[genre] }));
  const searchLabel = inY8Catalog ? y8.search : inAiCatalog ? aiWords(locale).search : t.search;
  return (
    <div className="store-toolbar">
      <div className="toolbar-inner">
        <div className="toolbar-links">
          <Link href={base}>{t.all}</Link>
          <details className="genre-menu"
            onPointerEnter={event => {
              if (event.pointerType === "mouse" && matchMedia("(hover: hover)").matches) event.currentTarget.open = true;
            }}
            onPointerLeave={event => {
              if (event.pointerType === "mouse" && !event.currentTarget.querySelector(":focus-visible")) event.currentTarget.open = false;
            }}
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }}
            onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}>
            <summary>
              {t.categories}
              <ChevronDown size={13} />
            </summary>
            <div>
              {genres.map((genre) => (
                <Link key={genre.href} href={genre.href}
                  onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}>
                  {genre.label}
                </Link>
              ))}
            </div>
          </details>
          <a href={y8Base}>{t.browser}</a>
        </div>
        <form className="search-form" action={base} role="search">
          <input
            type="search"
            name="q"
            maxLength={100}
            placeholder={searchLabel}
            aria-label={searchLabel}
          />
          <button type="submit" aria-label={t.searchButton}>
            <Search size={19} />
          </button>
        </form>
      </div>
    </div>
  );
}
export function Footer({ locale }: { locale: Locale }) {
  const t = words(locale);
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <Brand locale={locale} />
          <p>{t.footer}</p>
        </div>
        <nav aria-label="Footer">
          <Link href={`/${locale}/about`}>{t.about}</Link>
          <Link href={`/${locale}/studio`}>
            {t.studio}
            <ArrowUpRight size={13} />
          </Link>
          <Link href={`/${locale}/privacy`}>{t.privacy}</Link>
          <Link href={`/${locale}/terms`}>{t.terms}</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} GAVIX</span>
        <span className="status-dot">{t.beta}</span>
      </div>
    </footer>
  );
}
