"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  getStoredToken,
  KEYCLOAK_CLIENT_ID,
  KEYCLOAK_TOKEN_URL,
  setStoredToken,
} from "./api";
import type { UserProfile } from "./types";

interface AuthContextValue {
  token: string | null;
  user: UserProfile | null;
  loading: boolean;
  loginWithPassword: (username: string, password: string) => Promise<void>;
  loginWithToken: (token: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (jwt: string) => {
    const claims = decodeJwtPayload(jwt);
    const fallback: UserProfile = {
      userId: typeof claims?.sub === "string" ? claims.sub : undefined,
      email: typeof claims?.email === "string" ? claims.email : undefined,
      name:
        typeof claims?.name === "string"
          ? claims.name
          : typeof claims?.preferred_username === "string"
          ? claims.preferred_username
          : "CRM User",
      orgId: typeof claims?.org_id === "string" ? claims.org_id : undefined,
    };

    try {
      const data = await api.get<Record<string, unknown>>("/api/App/user");
      setUser({
        ...fallback,
        userId: (data?.userId as string) || (data?.id as string) || fallback.userId,
        email: (data?.email as string) || fallback.email,
        name:
          (data?.name as string) ||
          (data?.userName as string) ||
          fallback.name,
        orgId: (data?.orgId as string) || fallback.orgId,
        roles: Array.isArray(data?.roles) ? (data.roles as string[]) : undefined,
        permissions: Array.isArray(data?.permissions)
          ? (data.permissions as string[])
          : undefined,
      });
    } catch {
      setUser(fallback);
    }
  }, []);

  useEffect(() => {
    const existing = getStoredToken();
    if (!existing) {
      setLoading(false);
      return;
    }
    const claims = decodeJwtPayload(existing);
    const exp = typeof claims?.exp === "number" ? claims.exp * 1000 : 0;
    if (exp && exp < Date.now()) {
      setStoredToken(null);
      setLoading(false);
      return;
    }
    setToken(existing);
    loadProfile(existing).finally(() => setLoading(false));
  }, [loadProfile]);

  const loginWithToken = useCallback(
    async (rawToken: string) => {
      const clean = rawToken.trim().replace(/^Bearer\s+/i, "");
      if (!clean || clean.split(".").length !== 3) {
        throw new Error("Please enter a valid JWT Bearer token.");
      }
      setStoredToken(clean);
      setToken(clean);
      await loadProfile(clean);
      router.push("/");
    },
    [loadProfile, router]
  );

  const loginWithPassword = useCallback(
    async (username: string, password: string) => {
      const body = new URLSearchParams({
        grant_type: "password",
        client_id: KEYCLOAK_CLIENT_ID,
        username: username.trim(),
        password,
      });
      const res = await fetch(KEYCLOAK_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      const json = (await res.json().catch(() => null)) as
        | { access_token?: string; error_description?: string; error?: string }
        | null;
      if (!res.ok || !json?.access_token) {
        throw new Error(
          json?.error_description || json?.error || "Invalid username or password"
        );
      }
      await loginWithToken(json.access_token);
    },
    [loginWithToken]
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    router.push("/login");
  }, [router]);

  const refreshUser = useCallback(async () => {
    if (token) await loadProfile(token);
  }, [loadProfile, token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        loginWithPassword,
        loginWithToken,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
