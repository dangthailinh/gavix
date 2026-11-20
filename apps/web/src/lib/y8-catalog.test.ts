import { existsSync } from "node:fs";
import { instantIds, spotlightIds } from "./store-selection";
import { describe, expect, it } from "vitest";
import { filterY8Games, readY8Query, y8CatalogHref, y8Category } from "./y8-catalog";
import { y8Games } from "./y8-demo";
import { y8Words } from "./y8-i18n";

describe("publisher catalog discovery", () => {
  it("combines search, category and technology without changing the snapshot", () => {
    const query = readY8Query({ q: "  PUPPY  ", category: "puzzle", technology: "html5" });
    expect(filterY8Games(query).map((g) => g.id)).toEqual(["puppy_match_html5"]);
    expect(filterY8Games({ ...query, category: "sports" })).toEqual([]);
    expect(filterY8Games(readY8Query({}))).toHaveLength(y8Games.length);
  });
  it("normalizes repeated/unknown params and encodes shared filter URLs", () => {
    expect(readY8Query({ q: ["a", "b"], category: "__proto__", technology: "flash" }))
      .toEqual({ q: "", category: "", technology: "", sort: "", page: 1 });
    const query = readY8Query({ q: "a&category=sports" });
    expect(new URL(y8CatalogHref("/vi/demo/html5", query), "https://gavix.test").searchParams.get("category")).toBeNull();
    expect(readY8Query({ q: "a".repeat(200) }).q).toHaveLength(100);
  });
  it("finds new titles by folded genre and sorts without changing the shared order", () => {
    const original = y8Games.map(game => game.id);
    expect(filterY8Games(readY8Query({q: "moto lai xe"})).map(game => game.id)).toEqual(["moto_flip_race"]);
    const az = filterY8Games(readY8Query({category: "creative", sort: "az"}));
    expect(az.length).toBeGreaterThan(2);
    expect(filterY8Games(readY8Query({category: "creative", sort: "za"}))).toEqual([...az].reverse());
    expect(y8Games.map(game => game.id)).toEqual(original);
    expect(y8CatalogHref("/vi/demo/html5", readY8Query({sort: "az", page: "2"}))).toContain("sort=az&page=2");
  });
  it("resolves every shelf pick and ships artwork for every publisher game", () => {
    const ids = new Set(y8Games.map(game => game.id));
    for (const slug of [...instantIds, ...spotlightIds]) expect(ids.has(slug)).toBe(true);
    for (const game of y8Games) {
      expect(existsSync(new URL(`../../public/y8/${game.id}.webp`, import.meta.url))).toBe(true);
    }
  });
  it("requires category and both translations for every published entry", () => {
    for (const game of y8Games) {
      expect(y8Category[game.id]).toBeTruthy();
      for (const locale of ["vi", "en"] as const) {
        expect(y8Words(locale).descriptions[game.id]).toBeTruthy();
        expect(y8Words(locale).instructions[game.id]).toBeTruthy();
      }
    }
  });
});
