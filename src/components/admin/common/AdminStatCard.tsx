import React from "react";
import { Card } from "@/components/ui/Card";
import { AdminIcon } from "@/components/admin/common/AdminIcon";

interface AdminStatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  iconName: string;
  badgeLabel?: string;
}

export function AdminStatCard({
  label,
  value,
  helper,
  iconName,
  badgeLabel = "Demo",
}: AdminStatCardProps) {
  return (
    <Card elevated className="p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
          {label}
        </span>
        <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-border bg-background-secondary">
          <AdminIcon
            name={iconName}
            className="h-4 w-4 text-navy dark:text-champagne"
          />
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <p className="editorial-heading text-4xl font-semibold text-foreground">
          {value}
        </p>
        <span className="font-mono text-[10px] uppercase tracking-widest text-gold">
          {badgeLabel}
        </span>
      </div>

      {helper ? (
        <p className="text-xs text-foreground-secondary">{helper}</p>
      ) : null}
    </Card>
  );
}
