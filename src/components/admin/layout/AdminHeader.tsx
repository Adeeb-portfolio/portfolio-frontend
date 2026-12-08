"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { AdminBreadcrumbs } from "@/components/admin/common/AdminBreadcrumbs";
import { AdminDropdown } from "@/components/admin/common/AdminDropdown";
import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { useAdminAuth } from "@/components/admin/auth/AdminAuthProvider";
import {
  ADMIN_NAV_ITEMS,
  getAdminRouteMeta,
} from "@/config/admin-navigation";

interface AdminHeaderProps {
  onOpenMobileSidebar: () => void;
}

export function AdminHeader({ onOpenMobileSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const routeMeta = getAdminRouteMeta(pathname);
  const { admin, logout } = useAdminAuth();
  const [moduleQuery, setModuleQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const quickMatches = useMemo(() => {
    const q = moduleQuery.trim().toLowerCase();
    if (!q) return ADMIN_NAV_ITEMS.slice(0, 5);
    return ADMIN_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [moduleQuery]);

  const initials = useMemo(() => {
    if (!admin?.name) return "AD";
    return admin.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }, [admin]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open admin menu"
            className="inline-flex items-center justify-center rounded-sm border border-border bg-background p-2 text-foreground transition-colors hover:border-champagne lg:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <AdminBreadcrumbs
              items={[
                { label: "Admin", href: "/admin/dashboard" },
                { label: routeMeta.group },
                { label: routeMeta.label },
              ]}
            />
            <p className="truncate font-heading text-xl font-semibold text-foreground">
              {routeMeta.label}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative hidden md:block w-60">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-foreground-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={moduleQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              onChange={(e) => setModuleQuery(e.target.value)}
              placeholder="Jump to CMS module..."
              aria-label="Jump to CMS module"
              className="w-full rounded-sm border border-border bg-background py-1.5 pl-8 pr-3 text-xs text-foreground placeholder:text-foreground-muted focus:border-champagne focus:outline-none"
            />
            {searchFocused ? (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 rounded-sm border border-border bg-surface-elevated p-1.5 shadow-sm">
                {quickMatches.length === 0 ? (
                  <p className="px-2.5 py-2 text-xs text-foreground-muted">
                    No matching CMS module
                  </p>
                ) : (
                  quickMatches.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-xs text-foreground hover:bg-background-secondary"
                    >
                      <AdminIcon
                        name={item.iconName}
                        className="h-3.5 w-3.5 text-gold"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  ))
                )}
              </div>
            ) : null}
          </div>

          <ThemeToggle />

          <AdminDropdown
            label="Admin profile menu"
            trigger={
              <span className="inline-flex items-center gap-2 rounded-sm border border-border bg-background px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-champagne">
                <span className="flex h-6 w-6 items-center justify-center rounded-sm bg-navy font-mono text-[10px] font-semibold text-on-navy">
                  {initials}
                </span>
                <span className="hidden sm:inline font-medium">
                  {admin?.name || "Administrator"}
                </span>
                <ChevronDown
                  className="h-3.5 w-3.5 text-foreground-muted"
                  aria-hidden="true"
                />
              </span>
            }
          >
            <div className="space-y-1 p-1 text-xs">
              <div className="border-b border-border px-2.5 py-2 space-y-0.5">
                <p className="font-semibold text-foreground">
                  {admin?.name || "Administrator"}
                </p>
                <p className="truncate text-[11px] text-foreground-secondary">
                  {admin?.email}
                </p>
                <p className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-gold">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>{admin?.role}</span>
                </p>
              </div>
              <Link
                href="/admin/profile"
                className="flex items-center gap-2 rounded-sm px-2.5 py-2 text-foreground-secondary hover:bg-background-secondary hover:text-foreground"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Profile Settings</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-danger hover:bg-danger/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </AdminDropdown>
        </div>
      </div>
    </header>
  );
}
