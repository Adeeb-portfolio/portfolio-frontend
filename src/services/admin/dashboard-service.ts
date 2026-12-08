import { apiFetch } from "@/services/api-client";
import type { AdminDashboardSummary } from "@/types/admin";

export async function getAdminDashboardSummary(): Promise<AdminDashboardSummary> {
  const res = await apiFetch<AdminDashboardSummary>("/admin/dashboard");
  return res.data;
}
