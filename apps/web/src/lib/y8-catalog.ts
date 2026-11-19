import additions from "../data/y8-additions.json";
import { matchesGame, searchKey } from "./game-search";
import { y8Words } from "./y8-i18n";
import { y8Games } from "./y8-demo";

export const y8Categories = ["puzzle", "arcade", "sports", "racing", "creative", "quiz", "action", "board"] as const;
export type Y8Category = (typeof y8Categories)[number];
export const y8Category: Record<string, Y8Category> = {
  ...Object.fromEntries(Object.entries(additions).map(([id, game]) => [id, game.category as Y8Category])),
  puppy_match_html5: "puzzle", animal_jigsaw_puzzle: "puzzle", block_sort: "puzzle",
  world_flags_quiz_webgl: "quiz", neon_jump_webgl: "arcade", solitaire_hawaiian: "puzzle",
  ping_pong_3d_webgl: "sports", car_push_driving: "racing", word_connect_webgl: "puzzle",
  diary_maggie_smoothie_craze: "creative", lexi_desert_glow: "creative", snake_rush_3d: "arcade",
};
export type Y8Query = { q: string; category: Y8Category | ""; technology: "" | "html5" | "unity_webgl"; sort: "" | "az" | "za"; page: number };
export function readY8Query(params: Record<string, string | string[] | undefined>): Y8Query {
  const category = typeof params.category === "string" ? params.category : "";
  return {
    q: typeof params.q === "string" ? params.q.trim().slice(0, 100) : "",
    sort: params.sort === "az" || params.sort === "za" ? params.sort : "",
    page: typeof params.page === "string" && /^[1-9]\d{0,5}$/.test(params.page) ? Number(params.page) : 1,
    category: y8Categories.includes(category as Y8Category) ? category as Y8Category : "",
    technology: params.technology === "html5" || params.technology === "unity_webgl" ? params.technology : "",
  };
}
export function filterY8Games(query: Y8Query) {
  const tokens = searchKey(query.q).split(" ").filter(Boolean);
  const games = y8Games.filter((game) => (!query.category || y8Category[game.id] === query.category)
    && (!query.technology || game.technology === query.technology)
    && matchesGame(tokens, game.title, y8Words("vi").categories[y8Category[game.id]], y8Words("en").categories[y8Category[game.id]], game.technology));
  if (query.sort) games.sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }) * (query.sort === "az" ? 1 : -1));
  return games;
}
export function y8CatalogHref(base: string, query: Y8Query) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.technology) params.set("technology", query.technology);
  if (query.sort) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  return `${base}${params.size ? `?${params}` : ""}`;
}
