"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import {
  ADMIN_NAV_ITEMS,
  type AdminNavGroup,
} from "@/config/admin-navigation";
import { AdminIcon } from "@/components/admin/common/AdminIcon";
import { BrandLogoMark } from "@/components/common/BrandLogoMark";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const GROUPS: AdminNavGroup[] = ["Overview", "Content Management", "Settings"];

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isItemActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const renderNavContent = (isMobile: boolean) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-navy-deep text-on-navy">
        <div
          className={cn(
            "flex h-16 shrink-0 items-center border-b border-white/10 px-4",
            isCompact ? "justify-center" : "justify-between"
          )}
        >
          <Link
            href="/admin/dashboard"
            onClick={isMobile ? onCloseMobile : undefined}
            className="flex items-center gap-3 overflow-hidden"
            title="Portfolio CMS Dashboard"
          >
            <BrandLogoMark
              alt="Mohammad Adeeb Admin CMS logo"
              sizeClassName="h-8 w-8 sm:h-9 sm:w-9"
              sizes="36px"
              priority
            />
            {!isCompact ? (
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-widest text-champagne">
                  Portfolio CMS
                </p>
                <p className="truncate font-heading text-lg font-semibold text-on-navy">
                  Mohammad Adeeb
                </p>
              </div>
            ) : null}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close admin sidebar"
              className="rounded-sm border border-white/15 p-1.5 text-on-navy/80 hover:border-champagne hover:text-champagne cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={cn(
                "hidden lg:inline-flex rounded-sm border border-white/15 p-1.5 text-on-navy/80 transition-colors hover:border-champagne hover:text-champagne cursor-pointer",
                isCompact && "ml-0"
              )}
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <nav
          aria-label="Admin CMS Navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
        >
          {GROUPS.map((group) => {
            const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
            return (
              <div key={group} className="space-y-1.5">
                {!isCompact ? (
                  <p className="px-2.5 font-mono text-[10px] uppercase tracking-widest text-on-navy/50">
                    {group}
                  </p>
                ) : (
                  <div className="mx-auto my-2 h-px w-6 bg-white/10" aria-hidden="true" />
                )}

                <ul className="space-y-1">
                  {items.map((item) => {
                    const active = isItemActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={isMobile ? onCloseMobile : undefined}
                          title={isCompact ? item.label : undefined}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group relative flex items-center gap-3 rounded-sm border px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
                            isCompact && "justify-center px-2",
                            active
                              ? "border-champagne/60 bg-navy text-champagne"
                              : "border-transparent text-on-navy/75 hover:bg-navy/50 hover:text-on-navy"
                          )}
                        >
                          <AdminIcon
                            name={item.iconName}
                            className={cn(
                              "h-4 w-4 shrink-0",
                              active
                                ? "text-champagne"
                                : "text-on-navy/70 group-hover:text-champagne"
                            )}
                          />
                          {!isCompact ? (
                            <span className="truncate">{item.label}</span>
                          ) : (
                            <span className="sr-only">{item.label}</span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            title={isCompact ? "View Public Portfolio" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-sm border border-white/15 px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-champagne transition-colors hover:border-champagne hover:bg-navy",
              isCompact && "justify-center px-2"
            )}
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {!isCompact ? <span>Public Site</span> : null}
          </Link>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          "hidden lg:block shrink-0 border-r border-border transition-[width] duration-200",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-deep/70 backdrop-blur-xs"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border">
            {renderNavContent(true)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
