"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ADMIN_UNAUTHORIZED_EVENT,
  ApiClientError,
  clearCsrfToken,
} from "@/services/api-client";
import {
  fetchCurrentAdmin,
  logoutAdmin,
  type AuthenticatedAdmin,
} from "@/services/admin/auth-service";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";

const PUBLIC_ADMIN_AUTH_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

interface AdminAuthContextValue {
  admin: AuthenticatedAdmin | null;
  loading: boolean;
  authError: string | null;
  refreshSession: () => Promise<AuthenticatedAdmin | null>;
  setAdminUser: (admin: AuthenticatedAdmin | null) => void;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(
  undefined
);

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AuthenticatedAdmin | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const isPublicAuthRoute = PUBLIC_ADMIN_AUTH_ROUTES.has(pathname);

  const refreshSession = useCallback(async (): Promise<AuthenticatedAdmin | null> => {
    try {
      const user = await fetchCurrentAdmin();
      setAdmin(user);
      setAuthError(null);
      return user;
    } catch (error) {
      setAdmin(null);
      if (
        error instanceof ApiClientError &&
        error.status !== 401 &&
        error.status !== 403
      ) {
        setAuthError(error.message);
      } else {
        setAuthError(null);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshSession();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshSession]);

  useEffect(() => {
    const onUnauthorized = () => {
      setAdmin(null);
      clearCsrfToken();
      if (!PUBLIC_ADMIN_AUTH_ROUTES.has(pathname)) {
        router.replace("/admin/login");
      }
    };

    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized);
    return () =>
      window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized);
  }, [pathname, router]);

  useEffect(() => {
    if (loading) return;

    if (!admin && !isPublicAuthRoute) {
      router.replace("/admin/login");
      return;
    }

    if (admin && pathname === "/admin/login") {
      router.replace("/admin/dashboard");
    }
  }, [admin, loading, isPublicAuthRoute, pathname, router]);

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setAdmin(null);
      router.replace("/admin/login");
    }
  }, [router]);

  const shouldBlockProtectedView = !isPublicAuthRoute && (loading || !admin);

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        authError,
        refreshSession,
        setAdminUser: setAdmin,
        logout,
      }}
    >
      {shouldBlockProtectedView ? (
        <div className="min-h-screen flex items-center justify-center bg-background p-6">
          <div className="w-full max-w-md">
            <AdminLoadingState label="Verifying administrator session..." />
          </div>
        </div>
      ) : (
        children
      )}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}
