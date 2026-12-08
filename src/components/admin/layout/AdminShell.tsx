"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AdminAuthProvider } from "@/components/admin/auth/AdminAuthProvider";
import { AdminSidebar } from "@/components/admin/layout/AdminSidebar";
import { AdminHeader } from "@/components/admin/layout/AdminHeader";

const AUTH_LAYOUT_ROUTES = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password",
]);

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const isAuthCanvas = AUTH_LAYOUT_ROUTES.has(pathname);

  return (
    <AdminAuthProvider>
      {isAuthCanvas ? (
        <div className="min-h-screen bg-background text-foreground">
          {children}
        </div>
      ) : (
        <div className="min-h-screen flex bg-background text-foreground">
          <AdminSidebar
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          <div className="flex flex-1 flex-col min-w-0">
            <AdminHeader onOpenMobileSidebar={() => setMobileOpen(true)} />
            <main className="flex-1 p-4 sm:p-6 lg:p-8">
              <div className="mx-auto w-full max-w-7xl space-y-6">
                {children}
              </div>
            </main>
          </div>
        </div>
      )}
    </AdminAuthProvider>
  );
}
