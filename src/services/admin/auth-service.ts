import { apiFetch, clearCsrfToken } from "@/services/api-client";

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN";
  isActive: boolean;
  lastLoginAt?: string | null;
  passwordChangedAt?: string | null;
}

export async function loginAdmin(payload: {
  email: string;
  password: string;
}): Promise<AuthenticatedAdmin> {
  const res = await apiFetch<{ admin: AuthenticatedAdmin }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    requiresCsrf: false,
  });
  return res.data.admin;
}

export async function fetchCurrentAdmin(): Promise<AuthenticatedAdmin> {
  const res = await apiFetch<{ admin: AuthenticatedAdmin }>("/auth/me", {
    method: "GET",
  });
  return res.data.admin;
}

export async function logoutAdmin(): Promise<void> {
  try {
    await apiFetch<null>("/auth/logout", {
      method: "POST",
      requiresCsrf: true,
    });
  } finally {
    clearCsrfToken();
  }
}

export async function invalidateAllAdminSessions(): Promise<void> {
  try {
    await apiFetch<null>("/auth/invalidate-sessions", {
      method: "POST",
      requiresCsrf: true,
    });
  } finally {
    clearCsrfToken();
  }
}

export async function forgotAdminPassword(email: string): Promise<string> {
  const res = await apiFetch<null>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
    requiresCsrf: false,
  });
  return res.message;
}

export async function resetAdminPassword(payload: {
  token: string;
  newPassword: string;
  confirmPassword?: string;
}): Promise<{ admin: AuthenticatedAdmin; message: string }> {
  const res = await apiFetch<{ admin: AuthenticatedAdmin }>(
    "/auth/reset-password",
    {
      method: "POST",
      body: JSON.stringify(payload),
      requiresCsrf: false,
    }
  );
  return {
    admin: res.data.admin,
    message: res.message,
  };
}
