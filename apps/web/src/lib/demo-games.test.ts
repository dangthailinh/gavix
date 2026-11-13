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
});
