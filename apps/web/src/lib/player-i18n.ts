import type { Locale } from "./i18n";

const labels = {
  vi: { showControls: "Hiện thanh điều khiển game", fullscreen: "Toàn màn hình", exitFullscreen: "Thoát toàn màn hình", fullscreenError: "Trình duyệt chưa cho phép toàn màn hình." },
  en: { showControls: "Show game controls", fullscreen: "Fullscreen", exitFullscreen: "Exit fullscreen", fullscreenError: "Fullscreen is unavailable in this browser." },
};

export const playerWords = (locale: Locale) => labels[locale];
