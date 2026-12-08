import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "champagne" | "navy" | "outline";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default:
    "bg-background-secondary text-foreground-secondary border border-border",
  champagne:
    "bg-champagne/15 text-foreground border border-champagne/50",
  navy:
    "bg-navy text-on-navy border border-navy",
  outline:
    "bg-transparent text-foreground-secondary border border-border",
};

export function Badge({
  variant = "default",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest",
        badgeVariants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
