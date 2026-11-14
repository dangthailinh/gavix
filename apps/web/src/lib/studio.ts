import type { GameCategory } from "./game-drafts";
export const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;
export type GameDraft = {
  title: string;
  description: string;
  category: GameCategory;
  categories: GameCategory[];
  aiAssisted: boolean;
};
export function validateArchive(file: { name: string; size: number }) {
  if (!file.name.toLowerCase().endsWith(".zip")) return "format";
  if (!file.size) return "empty";
  if (file.size > MAX_ARCHIVE_BYTES) return "size";
  return null;
}
export function exportDraft(draft: GameDraft, buildFilename: string) {
  return {
    schemaVersion: 1,
    status: "LOCAL_PREPARATION",
    ...draft,
    buildFilename,
    platform: "HTML5",
  };
}
