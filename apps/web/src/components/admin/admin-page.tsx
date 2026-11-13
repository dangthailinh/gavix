"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ShieldCheck, UsersRound } from "lucide-react";
import { AccountGate } from "../account";
import { api, type Account } from "@/lib/api";
import { adminWords } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";
import { adminError, allRoles, type AdminAuditPage, type AdminOverview, type AdminUser, type AdminUsers } from "./admin-api";
import { RoleEditor } from "./role-editor";
import styles from "./admin.module.css";

export function AdminPage({ locale }: { locale: Locale }) {
  const t = adminWords(locale);
  return <AccountGate locale={locale}>{user => user.roles.includes("ADMIN")
    ? <Dashboard key={user.id} actor={user} locale={locale} />
    : <section className="center-state"><ShieldCheck /><h1>{t.denied}</h1>
      {user.roles.includes("MODERATOR") && <Link className="button secondary" href={`/${locale}/moderation`}>{t.moderation}</Link>}
    </section>}</AccountGate>;
}

function Dashboard({ actor, locale }: { actor: Account; locale: Locale }) {
  const t = adminWords(locale);
  const [view, setView] = useState<"users" | "audit">("users");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [filter, setFilter] = useState({ q: "", role: "" });
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [users, setUsers] = useState<AdminUsers>();
  const [audit, setAudit] = useState<AdminAuditPage>();
  const [overview, setOverview] = useState<AdminOverview>();
  const [selected, setSelected] = useState<AdminUser>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [detailBusy, setDetailBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const detailRequest = useRef(0);
  const opener = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(""); setUsers(undefined); setAudit(undefined); setOverview(undefined);
      try {
        const [summary, data] = await Promise.all([
          api<AdminOverview>("/admin/overview", { signal: controller.signal }),
          view === "users" ? api<AdminUsers>(`/admin/users?${new URLSearchParams({ ...filter, page: String(page) })}`, { signal: controller.signal })
            : api<AdminAuditPage>(`/admin/audit?page=${page}`, { signal: controller.signal }),
        ]);
        if (controller.signal.aborted) return;
        setOverview(summary);
        if (view === "users") setUsers(data as AdminUsers); else setAudit(data as AdminAuditPage);
      } catch (e) { if (!controller.signal.aborted) setError(adminError(e, locale)); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load(); return () => controller.abort();
  }, [view, filter, page, refresh, locale]);
  useEffect(() => () => { detailRequest.current++; }, []);
  async function select(id: string, button?: HTMLButtonElement) {
    if (button) opener.current = button;
    const request = ++detailRequest.current;
    setDetailBusy(true); setDetailError(""); setSelected(undefined); setNotice("");
    try {
      const user = await api<AdminUser>(`/admin/users/${id}`);
      if (request === detailRequest.current) setSelected(user);
    } catch (e) { if (request === detailRequest.current) setDetailError(adminError(e, locale)); }
    finally { if (request === detailRequest.current) setDetailBusy(false); }
  }
  function closeEditor() { detailRequest.current++; setSelected(undefined); setDetailBusy(false); opener.current?.focus(); }
  const pageData = view === "users" ? users : audit;
  return <div className={styles.page}>
    <header className={styles.heading}>
      <div><p className={styles.kicker}><ShieldCheck size={16} />{t.adminOnly}</p><h1>{t.title}</h1><p className={styles.muted}>{t.subtitle}</p></div>
      <Link className="button secondary" href={`/${locale}/moderation`}>{t.moderation}<ArrowUpRight size={16} /></Link>
    </header>
    <dl className={styles.stats} aria-busy={loading}>
      {([["totalUsers", t.total], ["activeUsers", t.active], ["creators", t.creators], ["moderators", t.moderators], ["administrators", t.admins]] as const).map(([key, label]) =>
        <div key={key}><dt>{label}</dt><dd>{overview ? overview[key].toLocaleString(locale) : "—"}</dd></div>)}
    </dl>
    <nav className={styles.tabs} aria-label={t.title}>
      {(["users", "audit"] as const).map(tab => <button key={tab} aria-current={view === tab ? "page" : undefined} onClick={() => {
        setView(tab); setPage(0); closeEditor(); setDetailError(""); setNotice("");
      }}>{t[tab]}</button>)}
    </nav>
    {notice && <p className={styles.success} role="status">{notice}</p>}
    {view === "users" && <form className={styles.filters} onSubmit={e => { e.preventDefault(); setFilter({ q: query.trim(), role }); setPage(0); closeEditor(); }}>
      <label>{t.search}<input type="search" value={query} maxLength={100} onChange={e => setQuery(e.target.value)} /></label>
      <label>{t.roles}<select value={role} onChange={e => setRole(e.target.value)}><option value="">{t.all}</option>{allRoles.map(r => <option key={r}>{r}</option>)}</select></label>
      <button className="button secondary" type="submit">{t.apply}</button>
    </form>}
    {error && <div className={styles.error} role="alert">{error} <button className="button secondary" onClick={() => setRefresh(n => n + 1)}>{t.retry}</button></div>}
    {loading && <p className={styles.empty} role="status">{t.loading}</p>}
    {users && <div className={styles.userList}>
      {users.items.length === 0 && <p className={styles.empty}><UsersRound />{t.empty}</p>}
      {users.items.map(user => <article className={styles.userRow} key={user.id}>
        <div className={styles.identity}><div className={styles.avatar} aria-hidden="true">{user.displayName.slice(0, 1).toUpperCase()}</div>
          <div><h2>{user.displayName}</h2><p className={styles.muted}>@{user.handle} · {user.email ?? "—"}</p><small className={styles.muted}>{user.emailVerified ? t.verified : t.unverified}</small></div></div>
        <div><div className={styles.badges}>{user.roles.map(r => <span key={r}>{r}</span>)}</div><small className={styles.muted}>{t[`state_${user.status}`]}</small></div>
        <button className="button secondary" disabled={detailBusy} onClick={e => void select(user.id, e.currentTarget)} aria-label={`${t.manage}: ${user.displayName}`}>{t.manage}</button>
      </article>)}
    </div>}
    {detailBusy && <p role="status">{t.loading}</p>}
    {detailError && <p className={styles.error} role="alert">{detailError}</p>}
    {selected && <RoleEditor key={`${selected.id}:${selected.version}`} user={selected} actorId={actor.id} locale={locale}
      onClose={closeEditor} onReload={() => void select(selected.id)} onSaved={() => {
        closeEditor(); setNotice(t.saved); setRefresh(n => n + 1);
      }} />}
    {audit && <div className={styles.auditList}>
      {audit.items.length === 0 && <p className={styles.empty}>{t.auditEmpty}</p>}
      {audit.items.map(event => <article key={event.id} className={styles.auditEvent}>
        <div className={styles.sectionHead}><strong>@{event.actorHandle} → @{event.targetHandle}</strong><time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString(locale)}</time></div>
        <dl><dt>{t.before}</dt><dd>{event.previousRoles.join(" · ")}</dd><dt>{t.after}</dt><dd>{event.newRoles.join(" · ")}</dd><dt>{t.reason}</dt><dd>{event.reason}</dd></dl>
      </article>)}
    </div>}
    {pageData && <nav className={styles.pagination} aria-label={t.page}>
      <button className="button secondary" disabled={page === 0 || loading} onClick={() => { setPage(p => p - 1); closeEditor(); }}>{t.prev}</button>
      <span>{t.page} {page + 1}</span>
      <button className="button secondary" disabled={!pageData.hasMore || loading} onClick={() => { setPage(p => p + 1); closeEditor(); }}>{t.next}</button>
    </nav>}
  </div>;
}
