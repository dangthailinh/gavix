import snapshot from "../data/freetogame-demo.json";

export type DemoGame = (typeof snapshot.games)[number];
export const demoGames: readonly DemoGame[] = snapshot.games;
export const demoSource = { name: snapshot.source, url: snapshot.sourceUrl, fetchedAt: snapshot.fetchedAt };

export function filterDemoGames(query: { search?: string; category?: string; type?: string }) {
  const search = (query.search ?? "").trim().toLocaleLowerCase();
  const games = demoGames.filter((game) => {
    // The provider has no AI provenance. Never invent AI labels to populate this filter.
    if (query.type === "ai") return false;
    if (query.type === "browser" && game.platform !== "browser") return false;
    if (query.category && !game.categories.includes(query.category)) return false;
    return `${game.title} ${game.genre} ${game.developer} ${game.description}`.toLocaleLowerCase().includes(search);
  });
  return query.type === "new" ? games.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)) : games;
}

export function demoGame(id: string) { return demoGames.find((game) => game.id === id); }
