"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
  const updateAccount = useCallback(
    (user: Account) => setSession({ authenticated: true, user }),
    [],
  );
  const reload = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      setSession(await api<Session>("/auth/session"));
    } catch {
      setSession(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    let active = true;
    api<Session>("/auth/session")
      .then((value) => {
        if (active) setSession(value);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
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
