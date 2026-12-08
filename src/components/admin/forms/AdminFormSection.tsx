import React from "react";
import { Card } from "@/components/ui/Card";

interface AdminFormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function AdminFormSection({
  title,
  description,
  children,
}: AdminFormSectionProps) {
  return (
    <Card elevated className="p-6 space-y-5">
      <div className="border-b border-border pb-3 space-y-1">
        <h2 className="editorial-heading text-2xl font-semibold text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="text-xs leading-relaxed text-foreground-secondary">
            {description}
          </p>
        ) : null}
      </div>
      <div className="space-y-4">{children}</div>
    </Card>
  );
}
