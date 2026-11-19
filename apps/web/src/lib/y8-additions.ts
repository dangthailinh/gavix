import additions from "../data/y8-additions.json";
import type { Locale } from "./i18n";

const guides: Record<string, Record<Locale, string>> = {
  aim: { vi: "Chọn hướng ngắm rồi thực hiện cú ném hoặc bắn khi mục tiêu ở đúng vị trí.", en: "Aim first, then release when the target lines up." },
  dress: { vi: "Chọn từng mục trong bảng phụ kiện để thử và phối các chi tiết.", en: "Select options from the accessory menus to try different combinations." },
  food: { vi: "Làm theo các bước chuẩn bị và phục vụ hiển thị trong game.", en: "Follow the preparation and serving steps shown in the game." },
  obstacle: { vi: "Xem hướng điều khiển ở màn đầu rồi di chuyển qua các vật cản.", en: "Check the movement controls in the first level and steer past obstacles." },
  logic: { vi: "Quan sát bố cục màn chơi và thử thứ tự thao tác để giải câu đố.", en: "Inspect the layout and work out the order of moves to solve the puzzle." },
  timing: { vi: "Quan sát nhịp di chuyển rồi thực hiện thao tác khi đúng thời điểm.", en: "Watch the movement pattern and time your input to match." },
  match: { vi: "Tìm các mảnh phù hợp và chọn chúng theo quy tắc ở màn đầu.", en: "Find matching pieces and select them according to the first level’s rules." },
  connect: { vi: "Chọn các điểm hoặc ô tương ứng và tìm đường nối giữa chúng.", en: "Select corresponding points or tiles and find a path between them." },
  sort: { vi: "Chọn bóng và vị trí đích để gom các bóng cùng màu.", en: "Select balls and their destinations to group matching colors." },
  board: { vi: "Đến lượt mình, gieo xúc xắc và chọn hành động trên ô vừa đến.", en: "On your turn, roll the dice and choose an action on the space you land on." },
};

export function additionCopy(locale: Locale) {
  const entries = Object.entries(additions);
  return {
    descriptions: Object.fromEntries(entries.map(([id, entry]) => [id, entry[locale]])),
    instructions: Object.fromEntries(entries.map(([id, entry]) => [id, guides[entry.guide][locale]])),
  };
}
