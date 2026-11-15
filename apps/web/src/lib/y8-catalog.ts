import { y8Games } from "./y8-demo";

export const y8Categories = ["puzzle", "arcade", "sports", "racing", "creative", "quiz"] as const;
export type Y8Category = (typeof y8Categories)[number];
export const y8Category: Record<string, Y8Category> = {
  puppy_match_html5: "puzzle", animal_jigsaw_puzzle: "puzzle", block_sort: "puzzle",
  world_flags_quiz_webgl: "quiz", neon_jump_webgl: "arcade", solitaire_hawaiian: "puzzle",
  ping_pong_3d_webgl: "sports", car_push_driving: "racing", word_connect_webgl: "puzzle",
  diary_maggie_smoothie_craze: "creative", lexi_desert_glow: "creative", snake_rush_3d: "arcade",
};
export type Y8Query = { q: string; category: Y8Category | ""; technology: "" | "html5" | "unity_webgl" };
export function readY8Query(params: Record<string, string | string[] | undefined>): Y8Query {
  const category = typeof params.category === "string" ? params.category : "";
  return {
    q: typeof params.q === "string" ? params.q.trim().slice(0, 100) : "",
    category: y8Categories.includes(category as Y8Category) ? category as Y8Category : "",
    technology: params.technology === "html5" || params.technology === "unity_webgl" ? params.technology : "",
  };
}
export function filterY8Games(query: Y8Query) {
  const q = query.q.toLocaleLowerCase();
  return y8Games.filter((game) => (!query.category || y8Category[game.id] === query.category)
    && (!query.technology || game.technology === query.technology)
    && (!q || game.title.toLocaleLowerCase().includes(q)));
}
export function y8CatalogHref(base: string, query: Y8Query) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.category) params.set("category", query.category);
  if (query.technology) params.set("technology", query.technology);
  return `${base}${params.size ? `?${params}` : ""}`;
}
