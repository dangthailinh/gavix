"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { api, type Session, type Account } from "@/lib/api";
const AuthContext = createContext<{
  session: Session | null;
  loading: boolean;
  error: boolean;
  reload: () => Promise<void>;
  updateAccount: (user: Account) => void;
} | null>(null);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestVersion = useRef(0);
  const updateAccount = useCallback(
    (user: Account) => {
      requestVersion.current++;
      setSession({ authenticated: true, user });
    },
    [],
  );
  const reload = useCallback(async () => {
    const version = ++requestVersion.current;
    setLoading(true);
    setError(false);
    try {
      const session = await api<Session>("/auth/session");
      if (version === requestVersion.current) setSession(session);
    } catch {
      if (version === requestVersion.current) {
        setSession(null);
        setError(true);
      }
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      const version = ++requestVersion.current;
      void api<Session>("/auth/session")
        .then((value) => {
          if (active && version === requestVersion.current) {
            setSession(value);
            setError(false);
          }
        })
        .catch(() => {
          if (active && version === requestVersion.current) setError(true);
        })
        .finally(() => {
          if (active && version === requestVersion.current) setLoading(false);
        });
    };
    const onVisibility = () => { if (document.visibilityState === "visible") refresh(); };
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("gavix:session-expired", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("gavix:session-expired", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  return (
    <AuthContext.Provider
      value={{ session, loading, error, reload, updateAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("AuthProvider is required");
  return context;
}
