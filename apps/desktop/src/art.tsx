import { artwork, type Game } from "./games";
export function Art({ game }: { game: Game }) {
  const image = artwork(game);
  if (image) return <img className="animal-art" src={image} alt="" />;
  return (
    <div className="circuit-art" aria-hidden="true">
      <div className="tiles">
        {[1, 2, 3, 4, 5, 0, 7, 8, 9, 6, 10, 12, 13, 14, 11, 15].map((n, i) => (
          <i key={i} className={n ? "" : "gap"}>
            {n || ""}
          </i>
        ))}
      </div>
    </div>
  );
}
