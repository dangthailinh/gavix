"use client";
import { useCallback, useEffect, useState } from "react";
import type { components } from "@gavix/api-contract";
import { api } from "@/lib/api";
export function useAuthConfig() {
  const [config, setConfig] = useState<
    components["schemas"]["AuthConfig"] | null
  >(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => {
    setFailed(false);
    setAttempt((value) => value + 1);
  }, []);
  useEffect(() => {
    let active = true;
    api<components["schemas"]["AuthConfig"]>("/auth/config")
      .then((value) => {
        if (active) setConfig(value);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return { config, failed, retry };
}
