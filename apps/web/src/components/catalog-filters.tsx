"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { catalogWords } from "@/lib/catalog-i18n";
import { catalogCategories, type CatalogQuery } from "@/lib/catalog-query";

export function CatalogFilters({ locale, base, query, demo }: {
  locale: Locale; base: string; query: CatalogQuery; demo: boolean;
}) {
  const t = catalogWords(locale), common = words(locale);
  const [open, setOpen] = useState(false);
  const count = [query.q, query.genre, query.type].filter(Boolean).length;
  return <aside className="catalog-filters" aria-label={t.filters}>
    <button className="catalog-filter-toggle" aria-expanded={open} aria-controls="catalog-filter-form" onClick={() => setOpen(!open)}>
      <SlidersHorizontal size={18} />{t.filters}{count > 0 && <span>{count}</span>}<ChevronDown size={16} />
    </button>
    <form id="catalog-filter-form" key={JSON.stringify(query)} action={`${base}#catalog`} method="get"
      className={`catalog-filter-body${open ? " is-open" : ""}`}>
      <div className="catalog-filter-heading"><h3>{t.filters}</h3><Link href={`${base}#catalog`}>{t.reset}</Link></div>
      <label className="catalog-search-label" htmlFor="catalog-q">{demo ? t.demoSearch : t.search}</label>
      <div className="catalog-search"><Search size={16} /><input id="catalog-q" name="q" type="search" maxLength={100} defaultValue={query.q} /></div>
      <fieldset><legend>{t.collection}</legend>
        {[["", t.all], ["new", common.new], ["browser", common.browser], ...(demo ? [["windows", t.windows]] : []), ["ai", common.ai]].map(([value, label]) =>
          <label className="catalog-option" key={value}><input type="radio" name="type" value={value} defaultChecked={query.type === value} /><span>{label}</span></label>)}
      </fieldset>
      <fieldset><legend>{common.categories}</legend>
        <label className="catalog-option"><input type="radio" name="genre" value="" defaultChecked={!query.genre} /><span>{t.allGenres}</span></label>
        {catalogCategories.map((genre) => <label className="catalog-option" key={genre}>
          <input type="radio" name="genre" value={genre} defaultChecked={query.genre === genre} /><span>{common[genre]}</span>
        </label>)}
      </fieldset>
      {demo && <div className="catalog-sort"><label htmlFor="catalog-sort">{t.sort}</label><select id="catalog-sort" name="sort" defaultValue={query.sort}>
        <option value="newest">{t.newest}</option><option value="oldest">{t.oldest}</option><option value="title">{t.title}</option>
      </select></div>}
      <input type="hidden" name="view" value={query.view} />
      <button className="button primary catalog-apply" type="submit">{t.apply}</button>
    </form>
  </aside>;
}
