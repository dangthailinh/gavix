import catalog from "../data/offline-ai.json";

export const offlineGames = catalog.map(({ slug, title, gameId, releaseId, versionLabel, bytes, sha256, entryPoint, etag, playUrl, thumbnailUrl, genres, vi, en, saveVi, saveEn }) => ({
  slug, title, gameId, releaseId, versionLabel, bytes, sha256, entryPoint, etag, playUrl, thumbnailUrl, genres, vi, en, saveVi, saveEn,
}));
export const offlineWords = {
  vi: { title: "Game AI tải về máy", open: "Mở trong GAVIX Launcher", view: "Tải về máy", save: "Lưu trên máy", local: "Chơi offline", setup: "Cài GAVIX Launcher cho Windows", help: "Cài launcher trên Windows, mở trò bạn muốn và chọn Cài game. Sau khi tải xong, mở lại trò từ Thư viện để chơi tiếp trên máy này.", search: "Tìm game tải về", empty: "Chưa có game khớp với tìm kiếm.", all: "Xem tất cả", browser: "Chơi trên web", noBuild: "Cần GAVIX Launcher 0.6.0 trở lên trên Windows." },
  en: { title: "Downloadable AI games", open: "Open in GAVIX Launcher", view: "Download for PC", save: "Local saves", local: "Play offline", setup: "Install GAVIX Launcher for Windows", help: "Install the Windows launcher, open a game and choose Install. After downloading, reopen it from your Library to continue on this PC.", search: "Search downloadable games", empty: "No matching games.", all: "View all", browser: "Play on the web", noBuild: "Requires GAVIX Launcher 0.6.0 or later on Windows." },
};

export function offlineForGame(game: { playUrl?: string; thumbnailUrl?: string | null }) {
  return offlineGames.find(entry => entry.playUrl === game.playUrl || entry.thumbnailUrl === game.thumbnailUrl);
}
