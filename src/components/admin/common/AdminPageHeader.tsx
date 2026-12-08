import React from "react";
import { Badge } from "@/components/ui/Badge";

interface AdminPageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  badgeText?: string;
  actions?: React.ReactNode;
}

export function AdminPageHeader({
  eyebrow = "CMS Module",
  title,
  description,
  badgeText,
  actions,
}: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="meta-label text-gold">{eyebrow}</span>
          {badgeText ? <Badge variant="outline">{badgeText}</Badge> : null}
        </div>
        <h1 className="editorial-heading text-3xl font-semibold text-foreground sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-foreground-secondary">
            {description}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      ) : null}
    </div>
  );
}
