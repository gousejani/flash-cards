"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { ApiError, apiClient, type UserPublic } from "@/lib/api-client";

const AUTH_TOKEN_KEY = "auth_token";

type AuthContextValue = {
  user: UserPublic | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserPublic | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const signOut = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiClient.auth.me(storedToken);
      setToken(response.token);
      setUser(response.user);
    } catch {
      signOut();
    } finally {
      setIsLoading(false);
    }
  }, [signOut]);

  const signIn = useCallback(async (username: string, password: string) => {
    const response = await apiClient.auth.login(username, password);
    localStorage.setItem(AUTH_TOKEN_KEY, response.token);
    setToken(response.token);
    setUser(response.user);
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      signIn,
      signOut,
      refreshSession,
    }),
    [isLoading, refreshSession, signIn, signOut, token, user],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new ApiError(500, "useAuth must be used within AuthProvider");
  }

  return context;
}
