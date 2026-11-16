import type { Locale } from "./i18n";
const vi = {
  browse: "Tìm game dành cho bạn", subtitle: "Một bộ lọc nhỏ. Một thế giới mới.",
  filters: "Bộ lọc", apply: "Áp dụng bộ lọc", reset: "Xóa tất cả", allGenres: "Tất cả thể loại",
  search: "Tên game hoặc tác giả", demoSearch: "Tên game hoặc nhà phát triển", collection: "Khám phá", all: "Tất cả game",
  windows: "Game Windows", sort: "Sắp xếp", newest: "Ngày phát hành: mới nhất", oldest: "Ngày phát hành: cũ nhất",
  title: "Tên: A–Z", list: "Xem danh sách", grid: "Xem dạng lưới", remove: "Bỏ lọc",
  selected: "Bộ lọc đang chọn", showAll: "Xem tất cả", spotlight: "BỘ SƯU TẬP GAVIX",
  spotlightTitle: "Tìm thế giới\ntiếp theo.", spotlightText: "Từ những cuộc phiêu lưu rộng lớn đến một ván game ngay trên trình duyệt.",
  spotlightAction: "Khám phá bộ sưu tập", latest: "Phát hành gần đây", browser: "Game trình duyệt",
  adventure: "Thế giới phiêu lưu", collections: "Chọn cách khám phá", curated: "Tuyển chọn từ danh mục mẫu",
};
const en: typeof vi = {
  browse: "Find your next game", subtitle: "A little filtering. A whole new world.",
  filters: "Filters", apply: "Apply filters", reset: "Clear all", allGenres: "All genres",
  search: "Game or creator name", demoSearch: "Game or developer name", collection: "Discover", all: "All games",
  windows: "Windows games", sort: "Sort by", newest: "Release date: newest", oldest: "Release date: oldest",
  title: "Title: A–Z", list: "List view", grid: "Grid view", remove: "Remove filter",
  selected: "Active filters", showAll: "View all", spotlight: "THE GAVIX COLLECTION",
  spotlightTitle: "Find your\nnext world.", spotlightText: "From expansive adventures to a quick game in your browser.",
  spotlightAction: "Explore the collection", latest: "Recent releases", browser: "Browser games",
  adventure: "Adventure worlds", collections: "Choose your next adventure", curated: "Selected from the sample catalog",
};
export function catalogWords(locale: Locale) { return locale === "vi" ? vi : en; }
