import type { Locale } from "./i18n";

const vi = {
  title: "Chơi thử HTML5", badge: "Y8 · DEMO", open: "Chơi thử game HTML5 từ Y8",
  intro: "Một vài game từ danh mục nhúng chính thức của Y8. Chọn game và chơi ngay trong GAVIX.",
  back: "Về danh mục demo", play: "Chơi game", stop: "Dừng game", fullscreen: "Toàn màn hình",
  provider: "Chơi trên Y8", source: "Nguồn: Y8 — Games for your website", controls: "Cách chơi",
  privacy: "Bấm Chơi để kết nối đến Y8. Game có thể hiển thị quảng cáo và dùng cookie/bộ nhớ của Y8. GAVIX không lưu bản build hoặc chuyển tài khoản của bạn cho Y8.",
  waiting: "Đang mở khung game Y8…", loaded: "Game tải trực tiếp từ Y8. Khi màn hình bắt đầu xuất hiện, bấm Play trong game nếu được yêu cầu.",
  slow: "Y8 chưa phản hồi. Bạn có thể dừng, thử lại hoặc mở trang nguồn.",
  help: "Nếu game đứng, báo lỗi hoặc không vừa màn hình, hãy dừng rồi thử lại hoặc mở trên Y8. Tiến độ phụ thuộc vào Y8 và thiết bị của bạn.",
  fullscreenError: "Trình duyệt chưa cho phép toàn màn hình.", unavailable: "Game này chưa có mã nhúng được duyệt.",
  rights: "Game, hình ảnh và logo thuộc các chủ sở hữu tương ứng. Đây là demo bên ngoài, không phải game cộng đồng được phát hành trên GAVIX.",
  imageUnavailable: "Ảnh đang không khả dụng", collection: "Thử chơi · không cần tải xuống", more: "Chọn game khác", date: "Dữ liệu ngày",
  descriptions: {
    puppy_match_html5: "Chọn các khúc xương cùng màu để hoàn thành từng thử thách.",
    animal_jigsaw_puzzle: "Chọn một bức tranh động vật và ghép các mảnh lại với nhau.",
    block_sort: "Sắp xếp các khối màu vào đúng vị trí trong trò chơi giải đố.",
  } as Record<string, string>,
  instructions: {
    puppy_match_html5: "Bấm hoặc chạm vào khúc xương có màu phù hợp với chiếc hộp theo hướng dẫn trong game.",
    animal_jigsaw_puzzle: "Dùng chuột hoặc kéo bằng cảm ứng để đưa các mảnh ghép vào bức tranh.",
    block_sort: "Dùng chuột hoặc chạm để chọn các khối theo hướng dẫn trong game.",
  } as Record<string, string>,
};
const en: typeof vi = {
  title: "Play HTML5 demos", badge: "Y8 · DEMO", open: "Try playable HTML5 games from Y8",
  intro: "A small selection from Y8's official publisher catalog. Pick a game and play inside GAVIX.",
  back: "Back to the demo catalog", play: "Play game", stop: "Stop game", fullscreen: "Fullscreen",
  provider: "Play on Y8", source: "Source: Y8 — Games for your website", controls: "How to play",
  privacy: "Press Play to connect to Y8. Games may show ads and use Y8 cookies/storage. GAVIX does not host these builds or share your GAVIX account with Y8.",
  waiting: "Opening the Y8 game frame…", loaded: "The game loads directly from Y8. Press Play inside the game once its start screen appears.",
  slow: "Y8 has not responded. Stop, retry, or open the source page.",
  help: "If the game freezes, fails, or does not fit, stop and retry or open it on Y8. Progress depends on Y8 and your device.",
  fullscreenError: "Fullscreen is not available in this browser.", unavailable: "This game has no approved embed.",
  rights: "Games, artwork and logos belong to their respective owners. These are external demos, not community releases published on GAVIX.",
  imageUnavailable: "Image unavailable", collection: "Try a game · no download needed", more: "Choose another game", date: "Snapshot from",
  descriptions: {
    puppy_match_html5: "Match colored bones to complete each puzzle.",
    animal_jigsaw_puzzle: "Choose an animal picture and put the pieces together.",
    block_sort: "Arrange colored blocks in this sorting puzzle.",
  },
  instructions: {
    puppy_match_html5: "Click or tap a bone matching the box's color, following the in-game instructions.",
    animal_jigsaw_puzzle: "Drag the pieces with your mouse or touchscreen to complete the picture.",
    block_sort: "Use the mouse or touch to select blocks, following the in-game instructions.",
  },
};
export function y8Words(locale: Locale) { return locale === "vi" ? vi : en; }
