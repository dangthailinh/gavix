import type { Locale } from "./i18n";

const vi = {
  quickView: "Xem nhanh", close: "Đóng xem nhanh", play: "Phát video xem trước", pause: "Tạm dừng video",
  muted: "Video tắt tiếng", still: "Ảnh trong game", unavailable: "Video chưa tải được. Đang hiển thị ảnh game.",
  source: "Nguồn video", creators: "Từ những nhà sáng tạo", creatorsNote: "Khám phá game và đội ngũ đứng sau những thế giới này.",
  creatorGames: "Xem game", categoryNote: "Chọn một thể loại. Khám phá theo cách của bạn.",
  categoryAction: "Nhịp độ & thử thách", categoryAdventure: "Những thế giới để khám phá", categoryPuzzle: "Một thử thách cho trí óc",
  categoryCasual: "Thư giãn & vui chơi", categorySimulation: "Xây dựng thế giới riêng", sample: "Bộ sưu tập mẫu",
};
const en: typeof vi = {
  quickView: "Quick look", close: "Close preview", play: "Play video preview", pause: "Pause video",
  muted: "Muted video", still: "In-game image", unavailable: "Video unavailable. Showing a game image.",
  source: "Video source", creators: "From the creators", creatorsNote: "Discover the games and the people behind their worlds.",
  creatorGames: "View games", categoryNote: "Pick a genre. Find your kind of game.",
  categoryAction: "Pace & challenge", categoryAdventure: "Worlds to discover", categoryPuzzle: "A challenge for your mind",
  categoryCasual: "Relax & play", categorySimulation: "Build your own world", sample: "Sample collection",
};
export function previewWords(locale: Locale) { return locale === "vi" ? vi : en; }
