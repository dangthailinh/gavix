import { offlineGames } from "../../web/src/lib/offline-ai";

export const offlineMetadata = new Map(offlineGames.map(game => [game.gameId, game]));
const covers = import.meta.glob<string>("../../web/public/offline-ai/*.webp", {
  eager: true, query: "?url", import: "default",
});
export function packageCover(id: string) {
  const game = offlineMetadata.get(id);
  return game && covers[`../../web/public/offline-ai/${game.slug}.webp`];
}

export function recentIds(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("playedGames") || "[]");
    const old = localStorage.getItem("recent");
    const ids: string[] = Array.isArray(saved) ? saved.filter((v): v is string => typeof v === "string") : [];
    return [...new Set(old ? [...ids, old] : ids)].slice(0, 12);
  } catch { return []; }
}
export function rememberPlay(id: string) {
  try {
    localStorage.setItem("playedGames", JSON.stringify([id, ...recentIds().filter(v => v !== id)].slice(0, 12)));
    window.dispatchEvent(new Event("gavix:played"));
  } catch { /* Play is available without browser storage. */ }
}

export const shelfWords = {
  vi: {
    spotlight: "Tiêu điểm", light: "Game dưới 10 MiB", downloadable: "Tải về máy", seeGame: "Xem game",
    prev: "Trước", next: "Sau", overview: "Tổng quan", index: "Danh sách game", recent: "Chơi gần đây",
    pcGames: "Game cài trên máy", onlineGames: "Game GAVIX trên trình duyệt", y8Games: "Game Y8",
    onlineHint: "Mở trực tiếp trong launcher; tiến độ lưu theo từng game.", y8Hint: "Chơi qua player web Y8; không cài vào máy như game PC.",
    ready: "Sẵn sàng chơi", installed: "Đã cài trên máy", all: "Tất cả game", manage: "Quản lý game",
    play: "Chơi game", online: "Chơi trực tuyến", community: "Cộng đồng", guides: "Hướng dẫn chơi",
    reviews: "Đánh giá", comments: "Bình luận", hubs: "Chọn game", search: "Tìm game trong cộng đồng",
    empty: "Không có game phù hợp.", noEntries: "Chưa có bài nào cho game này.", loading: "Đang tải…",
    blocked: "Máy chủ đang yêu cầu quyền truy cập để tải nội dung cộng đồng.", fail: "Chưa tải được nội dung cộng đồng.",
    retry: "Thử lại", more: "Xem thêm", browseWeb: "Mở trên GAVIX", guide: "Cách chơi", download: "Tải xuống",
  },
  en: {
    spotlight: "Spotlight", light: "Games under 10 MiB", downloadable: "Download for PC", seeGame: "View game",
    prev: "Previous", next: "Next", overview: "Overview", index: "Game list", recent: "Recently played",
    pcGames: "Installed PC games", onlineGames: "GAVIX browser games", y8Games: "Y8 games",
    onlineHint: "Open in the launcher; each game keeps its own local progress.", y8Hint: "Play through the Y8 web player; these are not installed as PC games.",
    ready: "Ready to play", installed: "Installed on this PC", all: "All games", manage: "Manage game",
    play: "Play game", online: "Play online", community: "Community", guides: "Game guides",
    reviews: "Reviews", comments: "Comments", hubs: "Select a game", search: "Find a community game",
    empty: "No matching games.", noEntries: "No posts for this game yet.", loading: "Loading…",
    blocked: "The server requires access to load community content.", fail: "Community content could not be loaded.",
    retry: "Retry", more: "Load more", browseWeb: "Open on GAVIX", guide: "How to play", download: "Downloads",
  },
};
