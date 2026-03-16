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


type AuthContextValue = {
  user: UserPublic | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserPublic | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const signOut = useCallback(() => {
    // todo: remove cookie
    setUser(null);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const response = await apiClient.auth.me();
      setUser(response.user);
    } catch {
      signOut();
    } finally {
      setIsLoading(false);
    }
  }, [signOut]);

  const signIn = useCallback(async (username: string, password: string) => {
    const response = await apiClient.auth.login(username, password);
    setUser(response.user);
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      signIn,
      signOut,
      refreshSession,
    }),
    [isLoading, refreshSession, signIn, signOut, user],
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
