import type { Locale } from "./i18n";

const vi = {
  label: "DEMO UI", open: "Xem giao diện với game mẫu", exit: "Về game cộng đồng",
  notice: "Đang xem danh mục mẫu. Các game này chưa được phát hành trên GAVIX.",
  source: "Dữ liệu và hình ảnh từ", snapshot: "Bản dữ liệu ngày", details: "Xem chi tiết",
  external: "Xem trên FreeToGame", externalNote: "Mở trang nguồn bên ngoài. GAVIX không lưu trữ bản build của game này.",
  collection: "Khám phá thêm", collectionNote: "Một vài thế giới để bắt đầu.",
  free: "Free-to-play", windows: "Windows", browser: "Trình duyệt (bên ngoài)",
  previous: "Game trước", next: "Game tiếp theo", slide: "Chọn game nổi bật", screenshot: "Ảnh game",
  imageUnavailable: "Ảnh đang không khả dụng", description: "Giới thiệu game", developer: "Nhà phát triển",
  publisher: "Nhà phát hành", released: "Ngày phát hành", platform: "Nền tảng", genre: "Thể loại",
  originalText: "Mô tả tiếng Anh từ nguồn.", rights: "Tên game và hình ảnh thuộc các chủ sở hữu tương ứng.",
  noAi: "Nguồn không cung cấp thông tin game được tạo bằng AI.",
  back: "Về danh mục mẫu", count: "game mẫu", empty: "Không có game mẫu phù hợp",
  clear: "Xóa bộ lọc", detailTitle: "Trang game mẫu", screenshotSelect: "Xem ảnh",
};
const en: typeof vi = {
  label: "UI DEMO", open: "Explore the sample game catalog", exit: "Back to community games",
  notice: "You are viewing sample data. These games are not published on GAVIX.",
  source: "Data and images from", snapshot: "Snapshot from", details: "View details",
  external: "View on FreeToGame", externalNote: "Opens the external source. GAVIX does not host this game's build.",
  collection: "More to discover", collectionNote: "A few worlds to get you started.",
  free: "Free-to-play", windows: "Windows", browser: "Browser (external)",
  previous: "Previous game", next: "Next game", slide: "Select featured game", screenshot: "Game screenshot",
  imageUnavailable: "Image unavailable", description: "About this game", developer: "Developer",
  publisher: "Publisher", released: "Release date", platform: "Platform", genre: "Genre",
  originalText: "Original English description from the source.", rights: "Game names and artwork belong to their respective owners.",
  noAi: "The source does not provide AI creation information.",
  back: "Back to sample catalog", count: "sample games", empty: "No matching sample games",
  clear: "Clear filters", detailTitle: "Sample game page", screenshotSelect: "View screenshot",
};
export function demoWords(locale: Locale) { return locale === "vi" ? vi : en; }
