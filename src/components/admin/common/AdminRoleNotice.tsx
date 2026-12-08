"use client";

import { ShieldAlert } from "lucide-react";
import { useAdminAuth } from "@/components/admin/auth/AdminAuthProvider";

export function AdminRoleNotice({
  resource = "these settings",
}: {
  resource?: string;
}) {
  const { admin } = useAdminAuth();

  if (!admin || admin.role === "SUPER_ADMIN") {
    return null;
  }

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-sm border border-warning/40 bg-warning/10 px-4 py-3 text-xs text-foreground"
    >
      <ShieldAlert
        className="mt-0.5 h-4 w-4 shrink-0 text-warning"
        aria-hidden="true"
      />
      <p>
        Signed in as <strong className="font-mono">{admin.role}</strong>. You
        can view {resource}, but saving changes requires{" "}
        <strong className="font-mono">SUPER_ADMIN</strong> privileges.
      </p>
    </div>
  );
}
