"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  type AuthUser,
  clearTokens,
  ensureValidToken,
  getDisplayName,
  getPrimaryRole,
  getRoles,
  getStoredTokens,
  loginWithPassword,
  logout as authLogout,
  parseUser,
  refreshAccessToken,
} from "@/lib/auth";
import { getOnboardingState } from "@/lib/onboarding";

interface AuthContextValue {
  user: AuthUser | null;
  roles: string[];
  displayName: string;
  primaryRole: string;
  isAuthenticated: boolean;
  isLoading: boolean;
  needsOnboarding: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshOnboarding: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const syncOnboarding = useCallback((u: AuthUser | null) => {
    if (!u) {
      setNeedsOnboarding(false);
      return;
    }
    const state = getOnboardingState(u.sub);
    setNeedsOnboarding(!state.completed);
  }, []);

  const bootstrap = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = getStoredTokens();
      if (!stored) {
        setUser(null);
        return;
      }

      let token = stored.access_token;
      if (Date.now() >= stored.expires_at - 30_000) {
        const refreshed = await refreshAccessToken();
        if (!refreshed) {
          setUser(null);
          return;
        }
        token = refreshed.access_token;
      } else {
        await ensureValidToken();
      }

      const parsed = parseUser(token);
      setUser(parsed);
      syncOnboarding(parsed);
    } catch {
      clearTokens();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [syncOnboarding]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (username: string, password: string) => {
      const parsed = await loginWithPassword(username, password);
      setUser(parsed);
      syncOnboarding(parsed);
    },
    [syncOnboarding],
  );

  const logout = useCallback(() => {
    authLogout();
    setUser(null);
    setNeedsOnboarding(false);
  }, []);

  const refreshOnboarding = useCallback(() => {
    syncOnboarding(user);
  }, [syncOnboarding, user]);

  const roles = useMemo(() => (user ? getRoles(user) : []), [user]);
  const displayName = user ? getDisplayName(user) : "";
  const primaryRole = getPrimaryRole(roles);

  const value = useMemo(
    () => ({
      user,
      roles,
      displayName,
      primaryRole,
      isAuthenticated: !!user,
      isLoading,
      needsOnboarding,
      login,
      logout,
      refreshOnboarding,
    }),
    [user, roles, displayName, primaryRole, isLoading, needsOnboarding, login, logout, refreshOnboarding],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
