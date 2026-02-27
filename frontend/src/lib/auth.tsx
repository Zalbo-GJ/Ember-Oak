"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, ApiError, type User } from "./api";

type Tokens = { access: string; refresh: string };
type AuthState = {
  user: User | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: { username: string; email: string; first_name: string; password: string }) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  authApi: <T>(path: string, init?: RequestInit) => Promise<T>;
};

const KEY = "eo-tokens";
const AuthContext = createContext<AuthState | null>(null);

function readTokens(): Tokens | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

function saveTokens(tokens: Tokens | null) {
  try {
    if (tokens) localStorage.setItem(KEY, JSON.stringify(tokens));
    else localStorage.removeItem(KEY);
  } catch {}
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    saveTokens(null);
    setUser(null);
  }, []);

  /** Authenticated request; refreshes the access token once on 401. */
  const authApi = useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const tokens = readTokens();
      if (!tokens) throw new ApiError(401, { detail: "Please sign in." });
      const call = (access: string) =>
        api<T>(path, { ...init, headers: { ...init.headers, Authorization: `Bearer ${access}` } });
      try {
        return await call(tokens.access);
      } catch (err) {
        if (!(err instanceof ApiError) || err.status !== 401) throw err;
        try {
          const { access } = await api<{ access: string }>("/auth/refresh/", {
            method: "POST",
            body: JSON.stringify({ refresh: tokens.refresh }),
          });
          saveTokens({ ...tokens, access });
          return await call(access);
        } catch {
          logout();
          throw new ApiError(401, { detail: "Your session expired. Please sign in again." });
        }
      }
    },
    [logout],
  );

  useEffect(() => {
    if (!readTokens()) {
      setReady(true);
      return;
    }
    authApi<User>("/auth/me/")
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, [authApi]);

  const login = useCallback(
    async (username: string, password: string) => {
      const tokens = await api<Tokens>("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      saveTokens(tokens);
      setUser(await authApi<User>("/auth/me/"));
    },
    [authApi],
  );

  const register = useCallback(async (data: Parameters<AuthState["register"]>[0]) => {
    const res = await api<Tokens & { user: User }>("/auth/register/", {
      method: "POST",
      body: JSON.stringify(data),
    });
    saveTokens({ access: res.access, refresh: res.refresh });
    setUser(res.user);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout, authApi, setUser }),
    [user, ready, login, register, logout, authApi],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
