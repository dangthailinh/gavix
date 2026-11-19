import type { Locale } from "./i18n";

const messages = {
  vi: {
    picks: "Đổi gió", puzzles: "Góc giải đố", arcadeShelf: "Bộ sưu tập Y8", browseShelf: "Khám phá bộ sưu tập",
    spotlight: "Tiêu điểm", selection: "Chọn game nổi bật", browse: "Khám phá game",
    collection: "Tất cả game AI", filters: "Tìm kiếm & bộ lọc", results: "Kết quả tìm kiếm",
    intro: "Những ý tưởng mới. Những cách chơi mới.", by: "Tác giả", browser: "Game trình duyệt",
    loading: "Đang tải game nổi bật…", unavailable: "Chưa tải được game nổi bật.",
  },
  en: {
    picks: "Try something different", puzzles: "Puzzle corner", arcadeShelf: "Y8 collection", browseShelf: "Explore collection",
    spotlight: "In the spotlight", selection: "Choose a featured game", browse: "Discover games",
    collection: "All AI games", filters: "Search & filters", results: "Search results",
    intro: "Fresh ideas. New ways to play.", by: "By", browser: "Browser game",
    loading: "Loading featured games…", unavailable: "Featured games could not be loaded.",
  },
};

export const storeWords = (locale: Locale) => messages[locale];
