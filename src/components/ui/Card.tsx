import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
}

export function Card({
  elevated = false,
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-sm border border-border transition-colors duration-200",
        elevated ? "bg-surface-elevated" : "bg-surface",
        interactive && "hover:border-champagne",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
