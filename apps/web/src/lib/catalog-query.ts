export const catalogCategories = ["action", "adventure", "puzzle", "casual", "simulation"] as const;
export type CatalogQuery = {
  q: string;
  genre: "" | (typeof catalogCategories)[number];
  type: "" | "new" | "browser" | "ai" | "windows";
  sort: "newest" | "oldest" | "title";
  view: "list" | "grid";
};
export type RawCatalogQuery = Record<string, string | string[] | undefined>;

export function readCatalogQuery(raw: RawCatalogQuery, demo = false): CatalogQuery {
  return {
    q: typeof raw.q === "string" ? raw.q.trim().slice(0, 100) : "",
    genre: catalogCategories.find((value) => value === raw.genre) ?? "",
    type: raw.type === "browser" || raw.type === "new" || raw.type === "ai" ? raw.type : demo && raw.type === "windows" ? "windows" : "",
    sort: demo && (raw.sort === "oldest" || raw.sort === "title") ? raw.sort : "newest",
    view: raw.view === "grid" ? "grid" : "list",
  };
}

export function catalogHref(base: string, query: CatalogQuery, patch: Partial<CatalogQuery> = {}) {
  const next = { ...query, ...patch };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.genre) params.set("genre", next.genre);
  if (next.type) params.set("type", next.type);
  if (next.sort !== "newest") params.set("sort", next.sort);
  if (next.view !== "list") params.set("view", next.view);
  return `${base}${params.size ? `?${params}` : ""}#catalog`;
}
