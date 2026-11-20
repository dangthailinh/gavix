export const spotlightIds = ["moto_flip_race", "castle_story_webgl", "vivienne_s_lifestyle_elite_academy", "neon_jump_webgl"] as const;
export const instantIds = ["basketball_target_master", "tile_connect_puzzle", "roxie_s_kitchen_sushi_pizza"] as const;

const displayWords = {
  vi: { spotlight: "Game nổi bật", choose: "Chọn game nổi bật", previous: "Game trước", next: "Game tiếp theo", instant: "Chơi ngay", all: "Xem tất cả", online: "Chơi online", detail: "Chi tiết game" },
  en: { spotlight: "Featured games", choose: "Select a featured game", previous: "Previous game", next: "Next game", instant: "Instant play", all: "View all", online: "Play online", detail: "Game details" },
};
export const displayText = (locale: "vi" | "en") => displayWords[locale];
