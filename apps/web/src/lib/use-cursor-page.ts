"use client";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";
import { mergeCursorItems, type CursorPage } from "./profile";
const itemKey = (item: unknown): string => {
  const value = item as { id?: string; gameId?: string; kind?: string; user?: { id: string } };
  return value.id ? `${value.kind ?? ""}:${value.id}` : value.gameId ?? value.user!.id;
};
/** Cursor pages are isolated by viewer and invalidation; stale responses never cross accounts. */
export function useCursorPage<T>(path: string | null, identity: string, limit = 20) {
  const [revision, setRevision] = useState(0);
  const [position, setPosition] = useState<{ key: string; cursor: string }>();
  const [attempt, setAttempt] = useState(0);
  const key = `${identity}:${path}:${limit}:${revision}`;
  const cursor = position?.key === key ? position.cursor : null;
  const [result, setResult] = useState<{ key: string; cursor: string | null; data?: CursorPage<T>; error?: ApiError }>();
  useEffect(() => {
    if (!path) return;
    const abort = new AbortController();
    const url = path + (path.includes("?") ? "&" : "?") + new URLSearchParams({ limit: String(limit), ...(cursor ? { cursor } : {}) });
    void api<CursorPage<T>>(url, { signal: abort.signal }).then(data => {
      if (!abort.signal.aborted) setResult(old => ({ key, cursor, data: {
        ...data, items: cursor && old?.key === key ? mergeCursorItems(old.data?.items ?? [], data.items, itemKey) : data.items,
      } }));
    }).catch(error => {
      if (!abort.signal.aborted) setResult(old => ({ key, cursor, data: old?.key === key ? old.data : undefined,
        error: error instanceof ApiError ? error : new ApiError("SERVICE_UNAVAILABLE", 503) }));
    });
    return () => abort.abort();
  }, [path, key, cursor, attempt, limit]);
  const current = result?.key === key ? result : undefined;
  const loading = !!path && (!current || current.cursor !== cursor);
  return {
    data: current?.data, error: current?.error, loading,
    more: () => { if (!loading && current?.data?.nextCursor) setPosition({ key, cursor: current.data.nextCursor }); },
    retry: () => setAttempt(n => n + 1),
    reload: useCallback(() => setRevision(n => n + 1), []),
  };
}
