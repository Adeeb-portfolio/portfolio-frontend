"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { BrandLogoMark } from "@/components/common/BrandLogoMark";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/Button";
import type { NavigationItem } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface PublicNavbarProps {
  wordmark: string;
  fullName: string;
  navigation: NavigationItem[];
  resumeUrl: string | null;
  resumeLabel: string;
}

function PublicNavbarInner({
  wordmark,
  fullName,
  navigation,
  resumeUrl,
  resumeLabel,
}: PublicNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isRouteActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={`${fullName} Home`}
          className="flex shrink-0 items-center gap-3 text-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-sm"
        >
          <BrandLogoMark
            alt={`${fullName} brand portrait logo`}
            sizeClassName="h-8 w-8 sm:h-9 sm:w-9"
            sizes="36px"
            priority
          />
          <span className="font-heading text-xl font-semibold tracking-tight text-navy dark:text-foreground">
            {wordmark || "M. Adeeb"}
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 xl:gap-2 lg:flex"
        >
          {navigation.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative px-2.5 py-2 text-xs font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-sm",
                  active
                    ? "text-navy dark:text-champagne font-semibold"
                    : "text-foreground-secondary hover:text-navy dark:hover:text-champagne"
                )}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-2.5 bottom-0.5 h-[1.5px] transition-opacity duration-200",
                    active ? "bg-champagne opacity-100" : "bg-champagne/60 opacity-0"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {resumeUrl ? (
            <a
              href={resumeUrl}
              download
              className={cn(
                buttonStyles({ variant: "outline", size: "sm" }),
                "hidden sm:inline-flex"
              )}
            >
              <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>{resumeLabel}</span>
            </a>
          ) : (
            <Link
              href="/contact"
              title="Resume upload configurable via Admin CMS"
              className={cn(
                buttonStyles({ variant: "outline", size: "sm" }),
                "hidden sm:inline-flex"
              )}
            >
              <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Resume</span>
            </Link>
          )}

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center justify-center rounded-sm border border-border bg-surface p-2 text-foreground transition-colors hover:border-champagne lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-border bg-surface lg:hidden"
        >
          <Container className="py-4 space-y-2">
            <nav aria-label="Mobile Navigation" className="grid gap-1">
              {navigation.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-sm px-3 py-2.5 text-sm transition-colors",
                      active
                        ? "border-l-2 border-champagne bg-background-secondary font-semibold text-navy dark:text-champagne"
                        : "text-foreground-secondary hover:bg-background hover:text-foreground"
                    )}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span className="font-mono text-[10px] uppercase tracking-widest text-gold">
                        Active
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-border pt-3">
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  download
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonStyles({ variant: "primary", size: "sm" }),
                    "w-full"
                  )}
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{resumeLabel}</span>
                </a>
              ) : (
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonStyles({ variant: "outline", size: "sm" }),
                    "w-full"
                  )}
                >
                  <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>Request Resume</span>
                </Link>
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}

export function PublicNavbar(props: PublicNavbarProps) {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/95 backdrop-blur-md">
          <Container className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BrandLogoMark
                alt={`${props.fullName} brand portrait logo`}
                sizeClassName="h-8 w-8 sm:h-9 sm:w-9"
                sizes="36px"
              />
              <span className="font-heading text-xl font-semibold tracking-tight text-navy dark:text-foreground">
                {props.wordmark || "M. Adeeb"}
              </span>
            </div>
          </Container>
        </header>
      }
    >
      <PublicNavbarInner {...props} />
    </Suspense>
  );
}
