import type { components } from "../../../packages/api-contract/generated";
import { y8Category } from "../../web/src/lib/y8-catalog";
import { y8Words } from "../../web/src/lib/y8-i18n";
import { words, type Lang } from "./strings";
import legacy from "./ids.json";

export type PublisherGame = {
  id: string;
  title: string;
  source: components["schemas"]["DesktopY8Source"];
};
export type AiEntry = {playUrl?:string;id:string;title:string;source:{kind:"AI";gameId:string};description:string;genre:string;creator:string};
export type Game = AiEntry | PublisherGame | { id: string; title: string; source: { kind: "BUNDLED" } };
export const circuit: Game = { id: legacy.offline, title: "Circuit 15", source: { kind: "BUNDLED" } };
export const animalId = legacy.online;
const covers = import.meta.glob<string>("../../web/public/y8/*.webp", { eager: true, query: "?url", import: "default" });
export function artwork(game: Game) {
  return game.source.kind === "Y8" ? covers[`../../web/public/y8/${game.source.sourceId}.webp`] : null;
}
export function metadata(game: Game, lang: Lang) {
  if ("creator" in game) return {publisher:game.creator || "GAVIX",genre:game.genre,description:game.description};
  if (game.source.kind === "BUNDLED")
    return { publisher: "GAVIX", genre: words[lang].circuitGenre, description: words[lang].circuitDesc };
  const text = y8Words(lang), slug = game.source.sourceId;
  const category = y8Category[slug];
  return { publisher: "Y8", genre: category ? text.categories[category] : "", description: text.descriptions[slug] ?? "" };
}
