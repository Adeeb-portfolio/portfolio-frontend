import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "space-y-3",
        align === "center" && "mx-auto max-w-2xl text-center",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-3",
          align === "center" && "justify-center"
        )}
      >
        {index ? (
          <span className="font-mono text-xs tracking-widest text-gold">
            {index}
          </span>
        ) : null}
        <span className="h-px w-8 bg-champagne" aria-hidden="true" />
        <span className="meta-label text-foreground-secondary">{eyebrow}</span>
      </div>
      <h2 className="editorial-heading text-3xl font-semibold text-foreground sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
          {description}
        </p>
      ) : null}
    </div>
  );
}
