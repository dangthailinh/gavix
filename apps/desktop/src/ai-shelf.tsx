import { useEffect, useRef, useState } from "react";
import { command } from "./native";
import type { AiEntry } from "./games";
import type { Lang } from "./strings";
export type AiRecord = {
  id: string;
  title: string;
  playUrl?: string | null;
  creator: string | null;
  description: string | null;
  genres: string[];
};
export function fromAi(row: AiRecord): AiEntry {
  return {
    id: row.id,
    title: row.title,
    playUrl: row.playUrl ?? undefined,
    description: row.description ?? "",
    genre: row.genres.join(" · "),
    creator: row.creator ?? "",
    source: { kind: "AI", gameId: row.id },
  };
}
export function AiShelf({
  lang,
  search,
  onSelect,
}: {
  lang: Lang;
  search: string;
  onSelect: (g: AiEntry) => void;
}) {
  const [rows, setRows] = useState<AiRecord[]>([]),
    [page, setPage] = useState(0),
    [more, setMore] = useState(false),
    [status, setStatus] = useState("loading"),
    [retry, setRetry] = useState(0);
  const generation = useRef(0);
  useEffect(() => {
    setPage(0);
    setRows([]);
    setMore(false);
  }, [search]);
  useEffect(() => {
    const request = ++generation.current;
    let active = true;
    const timer = setTimeout(() => {
      setStatus("loading");
      command<{ items: AiRecord[]; hasMore: boolean }>("ai_page", {
        page,
        query: search.slice(0, 100),
      })
        .then((data) => {
          if (!active || request !== generation.current) return;
          setRows((old) =>
            Array.from(
              new Map(
                [...(page ? old : []), ...data.items].map((g) => [g.id, g]),
              ).values(),
            ),
          );
          setMore(data.hasMore);
          setStatus("ready");
        })
        .catch((e) => {
          if (active) {
            setStatus(String(e) === "gateway" ? "gateway" : "failed");
            setMore(false);
          }
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [page, search, retry]);
  const vi = lang === "vi";
  return (
    <section className="catalog">
      <h2>{vi ? "Game AI" : "AI games"}</h2>
      <div className="rows">
        {rows.map((g) => (
          <button
            className="game-row"
            key={g.id}
            onClick={() => onSelect(fromAi(g))}
          >
            <b>{g.title}</b>
            <small>{g.genres.join(" · ")}</small>
          </button>
        ))}
      </div>
      {status === "loading" && (
        <p role="status">{vi ? "Đang tải danh mục…" : "Loading catalog…"}</p>
      )}
      {status === "ready" && !rows.length && (
        <p>{vi ? "Chưa có game phù hợp." : "No matching games."}</p>
      )}
      {(status === "gateway" || status === "failed") && (
        <p role="status">
          {vi
            ? status === "gateway"
              ? "Danh mục AI yêu cầu quyền truy cập máy chủ."
              : "Chưa tải được danh mục AI."
            : "AI catalog is unavailable."}{" "}
          <button onClick={() => setRetry((n) => n + 1)}>
            {vi ? "Thử lại" : "Retry"}
          </button>
        </p>
      )}
      {more && status === "ready" && (
        <button onClick={() => setPage((n) => n + 1)}>
          {vi ? "Xem thêm" : "Load more"}
        </button>
      )}
    </section>
  );
}
