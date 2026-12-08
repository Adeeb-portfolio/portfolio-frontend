import React, { useId } from "react";
import { cn } from "@/lib/utils";

export interface AdminSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

export const AdminSelect = React.forwardRef<HTMLSelectElement, AdminSelectProps>(
  ({ label, error, id, className, children, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={selectId}
          className="block font-mono text-xs uppercase tracking-wider text-foreground-secondary"
        >
          {label}
        </label>
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "w-full rounded-sm border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-foreground transition-colors focus:border-champagne focus:outline-none focus:ring-1 focus:ring-champagne",
            error && "border-danger",
            className
          )}
          {...props}
        >
          {children}
        </select>
        {error ? (
          <p id={errorId} role="alert" className="text-xs text-danger">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

AdminSelect.displayName = "AdminSelect";
