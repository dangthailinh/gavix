import type { components } from "@gavix/api-contract";
import { api } from "./api";

export type SavedGameDraft = components["schemas"]["GameDraft"];
export type DraftMetadata = components["schemas"]["DraftMetadata"];
/** Unsaved game details or metadata attached to an existing game. */
export type GameSubmission = DraftMetadata & { gameId?: string };
export type DraftPage = components["schemas"]["GameDraftPage"];
export type GameCategory = DraftMetadata["category"];
export const GAME_CATEGORIES: readonly GameCategory[] = ["action", "adventure", "puzzle", "casual", "simulation"];

export function draftMetadata(draft?: SavedGameDraft): DraftMetadata {
  return draft ? { title: draft.title, description: draft.description, category: draft.category,
    categories: [...draft.categories], platform: draft.platform, aiAssisted: draft.aiAssisted, ...(draft.presentation ? {presentation:draft.presentation}: {}) }
    : { title: "", description: "", category: "puzzle", categories: ["puzzle"], platform: "HTML5", aiAssisted: false };
}

export function categoriesFromForm(form: FormData): GameCategory[] {
  const selected = form.getAll("categories");
  return GAME_CATEGORIES.filter((category) => selected.includes(category));
}

export function saveGameDraft(metadata: DraftMetadata, requestId: string, current?: SavedGameDraft): Promise<SavedGameDraft> {
  const body = { ...metadata, title: metadata.title.trim(), description: metadata.description.trim(), category: metadata.categories[0] };
  return current
    ? api<SavedGameDraft>(`/studio/games/${current.id}`, { method: "PATCH", headers: { "If-Match": `"${current.version}"` }, body: JSON.stringify(body) })
    : api<SavedGameDraft>("/studio/games", { method: "POST", body: JSON.stringify({ clientRequestId: requestId, metadata: body }) });
}
