"use client";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";
/** Keyed responses prevent a previous page/user's data flashing during navigation. */
export function useResource<T>(path: string | null, identity = "", keepDuringRefresh = false) {
  const [revision, setRevision] = useState(0);
  const key = `${identity}:${path}:${keepDuringRefresh ? "" : revision}`;
  const [result, setResult] = useState<{ key: string; data?: T; error?: ApiError }>();
  useEffect(() => {
    if (!path) return;
    const abort = new AbortController();
    void api<T>(path, { signal: abort.signal }).then(data => { if (!abort.signal.aborted) setResult({ key, data }); }).catch(error => {
      if (!abort.signal.aborted) setResult({ key, error: error instanceof ApiError ? error : new ApiError("SERVICE_UNAVAILABLE", 503) });
    });
    return () => abort.abort();
  }, [path, key, revision]);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  return { data: result?.key === key ? result.data : undefined, error: result?.key === key ? result.error : undefined, reload };
}
