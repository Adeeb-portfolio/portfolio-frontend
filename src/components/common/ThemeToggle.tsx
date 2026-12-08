"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme, mounted } = useTheme();

  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-3 py-1.5 text-xs font-mono tracking-wider uppercase text-foreground transition-colors hover:border-champagne hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
        className
      )}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
          <span>Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
          <span>Dark</span>
        </>
      )}
    </button>
  );
}
