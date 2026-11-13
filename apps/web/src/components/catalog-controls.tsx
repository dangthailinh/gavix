import Link from "next/link";
import { LayoutGrid, List, X } from "lucide-react";
import { words, type Locale } from "@/lib/i18n";
import { catalogWords } from "@/lib/catalog-i18n";
import { catalogHref, type CatalogQuery } from "@/lib/catalog-query";

export function CatalogControls({ locale, base, query }: { locale: Locale; base: string; query: CatalogQuery }) {
  const t = catalogWords(locale), common = words(locale);
  const chips = [
    { key: "q" as const, value: query.q },
    { key: "genre" as const, value: query.genre && common[query.genre] },
    { key: "type" as const, value: query.type && (query.type === "windows" ? t.windows : common[query.type]) },
  ].filter((chip) => chip.value);
  return <>
    <div className="catalog-heading"><div><h2>{t.browse}</h2><p>{t.subtitle}</p></div>
      <nav className="catalog-view" aria-label={t.browse}>
        <Link href={catalogHref(base, query, { view: "list" })} aria-label={t.list} aria-current={query.view === "list" ? "page" : undefined}><List size={19} /></Link>
        <Link href={catalogHref(base, query, { view: "grid" })} aria-label={t.grid} aria-current={query.view === "grid" ? "page" : undefined}><LayoutGrid size={18} /></Link>
      </nav>
    </div>
    {chips.length > 0 && <nav className="catalog-chips" aria-label={t.selected}>
      {chips.map(({ key, value }) => <Link key={key} href={catalogHref(base, query, { [key]: "" })} aria-label={`${t.remove}: ${value}`}>
        {value}<X size={13} /></Link>)}
      <Link className="catalog-clear" href={catalogHref(base, query, { q: "", genre: "", type: "" })}>{t.reset}</Link>
    </nav>}
  </>;
}
