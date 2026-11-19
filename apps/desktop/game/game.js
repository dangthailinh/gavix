const en = new URLSearchParams(location.search).get("lang") === "en";
const text = (vi, eng) => (en ? eng : vi);
document.documentElement.lang = en ? "en" : "vi";
const board = document.getElementById("board"),
  count = document.getElementById("count"),
  win = document.getElementById("win");
board.ariaLabel = text("Bàn xếp số", "Sliding puzzle");
document.getElementById("hint").textContent = text(
  "Xếp các số từ 1 đến 15. Bấm ô cạnh khoảng trống để trượt.",
  "Order the tiles from 1 to 15. Select a tile next to the gap to slide it.",
);
const again = document.getElementById("again");
again.textContent = text("Ván mới", "New game");
let tiles = [],
  moves = 0;
const adjacent = (a, b) =>
  Math.abs((a % 4) - (b % 4)) +
    Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) ===
  1;
const solved = () => tiles.every((v, i) => v === (i + 1) % 16);
function swap(a, b) {
  [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
}
function fresh() {
  tiles = Array.from({ length: 16 }, (_, i) => (i + 1) % 16);
  let prev = -1;
  for (let i = 0; i < 45; i++) {
    const gap = tiles.indexOf(0);
    const options = tiles
      .map((_, j) => j)
      .filter((j) => adjacent(j, gap) && j !== prev);
    swap(gap, options[Math.floor(Math.random() * options.length)]);
    prev = gap;
  }
  moves = 0;
  render();
}
function render(focus) {
  const gap = tiles.indexOf(0),
    done = solved();
  board.replaceChildren(
    ...tiles.map((value, i) => {
      if (!value) return document.createElement("i");
      const tile = document.createElement("button");
      tile.textContent = String(value);
      tile.dataset.tile = value;
      const movable = !done && adjacent(i, gap);
      tile.setAttribute("aria-disabled", String(!movable));
      tile.tabIndex = movable ? 0 : -1;
      tile.onclick = () => {
        if (!movable) return;
        swap(gap, i);
        moves++;
        render(value);
      };
      return tile;
    }),
  );
  count.textContent = moves + text(" lượt", " moves");
  win.textContent = done ? text("Hoàn thành!", "Puzzle solved!") : "";
  if (focus) board.querySelector('[data-tile="' + focus + '"]')?.focus();
}
again.onclick = fresh;
fresh();
