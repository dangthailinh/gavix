import { describe, expect, it } from "vitest";
import { demoGame, demoGames, filterDemoGames } from "./demo-games";

describe("public game demo data", () => {
  it("contains only attributed, namespaced samples and allowlisted image URLs", () => {
    expect(demoGames.length).toBe(12);
    expect(new Set(demoGames.map((game) => game.id)).size).toBe(demoGames.length);
    for (const game of demoGames) {
      expect(game.id).toBe(`freetogame-${game.sourceId}`);
      expect(game.sourceUrl).toMatch(/^https:\/\/www\.freetogame\.com\/[\w-]+$/);
      for (const image of [game.thumbnail, ...game.screenshots]) {
        expect(image).toMatch(/^https:\/\/www\.freetogame\.com\/g\/\d+\/[\w.-]+\.(jpg|png|webp)$/);
      }
    }
    expect(demoGame("not-a-real-game")).toBeUndefined();
  });
  it("combines case-insensitive search, category and browser filters", () => {
    expect(filterDemoGames({ search: "  FORGE ", type: "browser", category: "simulation" }).map((g) => g.title)).toEqual(["Forge of Empires"]);
    expect(filterDemoGames({ search: "Warframe", type: "browser" })).toEqual([]);
    expect(filterDemoGames({ search: "no-such-game" })).toEqual([]);
  });
  it("never claims AI provenance and sorts releases without mutating the snapshot", () => {
    const before = demoGames.map((game) => game.id);
    expect(filterDemoGames({ type: "ai" })).toEqual([]);
    const dates = filterDemoGames({ type: "new" }).map((game) => game.releaseDate);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(demoGames.map((game) => game.id)).toEqual(before);
  });
  it("combines Windows, genre and search with explicit sorting", () => {
    expect(filterDemoGames({ type: "windows" })).toHaveLength(9);
    expect(filterDemoGames({ type: "windows", category: "adventure", search: "genshin", sort: "title" }).map((game) => game.title)).toEqual(["Genshin Impact"]);
    const titles = filterDemoGames({ sort: "title" }).map((game) => game.title);
    expect(titles[0]).toBe("Albion Online");
    expect(titles.at(-1)).toBe("World of Tanks");
    const oldest = filterDemoGames({ sort: "oldest" });
    expect(oldest[0].releaseDate <= oldest.at(-1)!.releaseDate).toBe(true);
    expect(filterDemoGames({ type: "windows", category: "puzzle" })).toEqual([]);
  });
});
