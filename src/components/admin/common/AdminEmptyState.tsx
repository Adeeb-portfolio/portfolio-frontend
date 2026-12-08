import React from "react";
import { Inbox } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface AdminEmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function AdminEmptyState({
  title,
  description,
  action,
}: AdminEmptyStateProps) {
  return (
    <Card elevated className="p-10 text-center space-y-4">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-sm border border-border bg-background-secondary">
        <Inbox className="h-5 w-5 text-gold" aria-hidden="true" />
      </div>
      <div className="space-y-1.5">
        <h3 className="editorial-heading text-2xl font-semibold text-foreground">
          {title}
        </h3>
        <p className="mx-auto max-w-md text-sm text-foreground-secondary">
          {description}
        </p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </Card>
  );
}
