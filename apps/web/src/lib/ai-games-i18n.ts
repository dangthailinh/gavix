import type { Locale } from "./i18n";
import { ApiError } from "./api";
import type { AiGame } from "./ai-games";

const vi = {
  showControls: "Hiện thanh điều khiển game", exitFullscreen: "Thoát toàn màn hình",
  frameBlocked: "GAVIX chưa cấp được quyền tải khung game này. Tải lại trang để cập nhật quyền nhúng.",
  controlsHint: "Bấm vào khung game để điều khiển. Nếu game giữ con trỏ, nhấn Esc trước khi dùng Dừng hoặc Toàn màn hình.",
  viewDetails: "Xem game", sourceOnly: "Chưa có bản nhúng hoạt động. Bạn có thể chọn game khác trong danh mục.",
  title: "Game AI", intro: "Khám phá game browser từ các nhà sáng tạo. Chọn một game và chơi ngay tại GAVIX.",
  admin: "Nhập Game AI", adminIntro: "Quét nguồn, kiểm tra khung chơi và duyệt game trước khi đưa vào danh mục.",
  search: "Tên game hoặc tác giả", genre: "Thể loại", model: "Model AI", source: "Nguồn", state: "Hiển thị", all: "Tất cả", filter: "Lọc game", clear: "Bỏ lọc",
  loading: "Đang tải…", empty: "Chưa có game phù hợp.", emptyAdmin: "Chọn nguồn và quét để bắt đầu nhập game.", error: "Không tải được dữ liệu. Vui lòng thử lại.",
  disabled: "Mục Game AI chưa được bật trên máy chủ.", denied: "Chỉ quản trị viên được quản lý nguồn game.",
  retry: "Thử lại", previous: "Trang trước", next: "Trang sau", page: "Trang", play: "Chơi game", stop: "Dừng game", fullscreen: "Toàn màn hình", fullscreenError: "Trình duyệt chưa cho phép toàn màn hình.",
  opening: "Đang mở khung game…", frameOpened: "Khung game đã mở. Làm theo hướng dẫn trong game để bắt đầu.", slow: "Game đang tải lâu. Bấm Thử lại để mở lại khung chơi.",
  external: "Mở trang web", privacy: "Chơi ngay tại GAVIX. Game tải từ máy chủ tác giả và tự quản lý tiến độ chơi.", unavailable: "Game này hiện chưa thể chơi trong GAVIX.",
  back: "Danh mục Game AI", creator: "Tác giả", unknownCreator: "Chưa rõ tác giả", origins: "Nguồn giới thiệu", imageUnavailable: "Chưa có ảnh game", scan: "Quét nguồn", scanning: "Đang quét", jobs: "Các lượt quét gần đây",
  added: "mới", updated: "đã có", excluded: "bị loại", errors: "lỗi", tasks: "trang / bước", inspect: "Xem và duyệt", preview: "Chơi thử", check: "Kiểm tra lại URL", save: "Lưu nội dung", saved: "Đã lưu thay đổi.",
  edit: "Thông tin hiển thị", name: "Tên game", description: "Giới thiệu của GAVIX", genresHint: "Các thể loại, ngăn cách bằng dấu phẩy", publish: "Duyệt và đưa lên web", hide: "Ẩn game", review: "Xác nhận chơi thử",
  confirm: "Tôi đã chơi thử URL hiện tại và xác nhận game không yêu cầu đăng nhập hoặc thanh toán để chơi.", note: "Ghi chú kiểm tra và quyền sử dụng", noteHint: "Ví dụ: đã thử bàn phím, tác giả cho phép nhúng.",
  needsPreview: "Mở Chơi thử trong tab riêng trước khi xác nhận. Nếu URL hoặc kết quả kiểm tra thay đổi, hãy tải lại trang này.",
  checkHint: "Không có header chặn iframe chưa có nghĩa là game đã chơi được. Hãy kiểm tra điều khiển, âm thanh và màn hình game.",
  expired: "Kết quả kiểm tra hết hạn. Bấm Kiểm tra lại URL trước khi duyệt.", conflict: "Dữ liệu đã thay đổi. Tải lại trang để dùng phiên bản mới nhất.", workerDisabled: "Worker nhập game chưa được bật trên máy chủ.", busyJob: "Nguồn này đang có lượt quét. Chờ hoàn tất rồi kiểm tra lại.",
  audit: "Lịch sử thao tác", checked: "Kiểm tra gần nhất", noCheck: "Chưa kiểm tra", previewTitle: "Chơi thử riêng tư", previewBack: "Quay lại trang duyệt", reload: "Tải lại trang", pendingPolicy: "Không cấp được quyền mở iframe. Tải lại trang hoặc kiểm tra lại URL.",
};
type Words = { [K in keyof typeof vi]: string };
const en: Words = {
  showControls: "Show game controls", exitFullscreen: "Exit fullscreen",
  frameBlocked: "GAVIX could not allow this game frame to load. Reload the page to refresh its embedding policy.",
  controlsHint: "Click inside the game to use its controls. If the game captures your pointer, press Esc before using Stop or Fullscreen.",
  viewDetails: "View game", sourceOnly: "A working embedded player is not available yet. Choose another game from the catalog.",
  title: "AI games", intro: "Discover browser games from independent creators. Choose a game and play here on GAVIX.", admin: "Import AI games", adminIntro: "Scan a source, test the player and approve games for the catalog.",
  search: "Game or creator", genre: "Genre", model: "AI model", source: "Source", state: "Visibility", all: "All", filter: "Filter games", clear: "Clear filters", loading: "Loading…", empty: "No matching games yet.", emptyAdmin: "Choose a source and scan to start importing games.", error: "Could not load data. Please try again.", disabled: "AI games are not enabled on this server.", denied: "Only administrators can manage game sources.", retry: "Try again", previous: "Previous", next: "Next", page: "Page", play: "Play game", stop: "Stop game", fullscreen: "Fullscreen", fullscreenError: "Fullscreen is unavailable in this browser.", opening: "Opening the game frame…", frameOpened: "The game frame is open. Follow the in-game instructions to begin.", slow: "The game is taking longer to load. Select Try again to reopen the player.", external: "Open website", privacy: "Play here on GAVIX. The game loads from its creator’s server and manages saved progress.", unavailable: "This game cannot currently be played on GAVIX.", back: "AI game catalog", creator: "Creator", unknownCreator: "Creator not listed", origins: "Listed by", imageUnavailable: "No game image", scan: "Scan source", scanning: "Scanning", jobs: "Recent scans", added: "new", updated: "existing", excluded: "excluded", errors: "errors", tasks: "pages / steps", inspect: "Review game", preview: "Test game", check: "Check URL again", save: "Save content", saved: "Changes saved.", edit: "Display information", name: "Game title", description: "GAVIX introduction", genresHint: "Genres, separated by commas", publish: "Approve and list game", hide: "Hide game", review: "Confirm play test", confirm: "I tested the current URL and confirmed that playing requires neither login nor payment.", note: "Test and usage permission notes", noteHint: "For example: keyboard tested; creator permits embedding.", needsPreview: "Open the private test page in a separate tab before confirming. Reload this page if the URL or check result changes.", checkHint: "No blocking iframe header does not prove that a game works. Check controls, sound and gameplay.", expired: "The URL check has expired. Check it again before approval.", conflict: "The data changed. Reload this page for the latest version.", workerDisabled: "The import worker is not enabled on this server.", busyJob: "This source has an active scan. Wait for it to finish before checking again.", audit: "Action history", checked: "Last check", noCheck: "Not checked", previewTitle: "Private play test", previewBack: "Back to review", reload: "Reload page", pendingPolicy: "The iframe policy is unavailable. Reload this page or check the URL again.",
};
export function aiWords(locale: Locale): Words { return locale === "vi" ? vi : en; }
const states: Record<string, [string, string]> = {
  DRAFT: ["Chờ duyệt", "Draft"], PUBLISHED: ["Đang hiển thị", "Published"], HIDDEN: ["Đã ẩn", "Hidden"], UNCHECKED: ["Chưa kiểm tra", "Unchecked"], CANDIDATE: ["Cần chơi thử", "Needs play test"], BLOCKED: ["Chặn nhúng", "Embedding blocked"], ERROR: ["Kiểm tra lỗi", "Check failed"], VERIFIED: ["Đã chơi thử", "Play tested"], RUNNING: ["Đang quét", "Scanning"], COMPLETED: ["Hoàn tất", "Completed"], FAILED: ["Có bước bị lỗi", "Some steps failed"], UNKNOWN: ["Chưa xác định", "Unknown"], FREE: ["Miễn phí", "Free"], LOGIN: ["Cần đăng nhập", "Login required"], PAID: ["Trả phí", "Paid"],
};
export function aiState(state: string, locale: Locale) { return states[state]?.[locale === "vi" ? 0 : 1] ?? state; }
export function aiPlayNote(game: Pick<AiGame, "checkReason" | "embedStatus" | "accessStatus">, locale: Locale): string {
  const notes: Record<string, [string, string]> = {
    AI_GAME_DESKTOP_PLAY_VERIFIED: ["Đã chơi thử trên máy tính. Nên dùng bàn phím và chuột; chưa xác nhận điều khiển cảm ứng.", "Play tested on desktop. Use a keyboard and mouse; touch controls are not confirmed."],
    AI_GAME_TOUCH_PLAY_VERIFIED: ["Đã chơi thử bằng chuột và cảm ứng. Xoay ngang điện thoại nếu cần thêm không gian.", "Play tested with mouse and touch. Rotate your phone for more room if needed."],
    AI_GAME_WIDE_SCREEN_VERIFIED: ["Đã chơi thử toàn màn hình trên máy tính. Game yêu cầu khung rộng ít nhất 1280 px; chọn Toàn màn hình trước khi chơi.", "Play tested in desktop fullscreen. This game needs a frame at least 1280 px wide; select Fullscreen before playing."],
    AI_GAME_UPSTREAM_RUNTIME_ERROR: ["Game gốc đang gặp lỗi khi khởi chạy. Hãy thử lại sau khi tác giả cập nhật.", "The original game encounters an error on startup. Try again after the creator updates it."],
    AI_GAME_NESTED_FRAME_DENIED: ["Máy chủ game chưa cho phép chơi nhúng trong GAVIX.", "The game server does not currently allow playing inside GAVIX."],
    AI_GAME_PLAY_NOT_CONFIRMED: ["Chưa xác nhận vào được màn chơi. Lần tải đầu có thể lâu; bấm vào khung game để nhận điều khiển.", "Gameplay is not confirmed yet. The first load may take a while; click inside the game to use its controls."],
    AI_GAME_NO_PUBLIC_PLAYER: ["Liên kết hiện tại chưa cung cấp bản game chơi trực tiếp.", "This link does not currently provide a directly playable game."],
    AI_GAME_PROFILE_REQUIRED: ["Game yêu cầu tạo hồ sơ riêng trước khi vào chơi. Chưa xác nhận được phần chơi sau bước này.", "The game requires a player profile first. Gameplay beyond that step has not been confirmed."],
  };
  if (game.accessStatus === "LOGIN") return locale === "vi" ? "Game yêu cầu tài khoản riêng của tác giả để chơi." : "This game requires an account with its creator.";
  if (game.accessStatus === "PAID") return locale === "vi" ? "Game yêu cầu quyền truy cập trả phí từ tác giả." : "This game requires paid access from its creator.";
  const note = notes[game.checkReason ?? ""];
  return note?.[locale === "vi" ? 0 : 1] ?? "";
}
export function aiError(error: unknown, locale: Locale) {
  const t = aiWords(locale);
  if (!(error instanceof ApiError)) return t.error;
  const map: Record<string, string> = { AI_GAMES_DISABLED: t.disabled, ACCESS_DENIED: t.denied, AI_GAME_VERSION_CONFLICT: t.conflict, AI_GAME_CHECK_EXPIRED: t.expired, AI_IMPORT_WORKER_DISABLED: t.workerDisabled, AI_IMPORT_ALREADY_RUNNING: t.busyJob, AI_GAME_EMBED_UNAVAILABLE: t.unavailable, AI_GAME_NOT_FOUND: t.unavailable, AI_GAME_PLAY_CONFIRMATION_REQUIRED: t.confirm };
  return map[error.code] ?? t.error;
}
