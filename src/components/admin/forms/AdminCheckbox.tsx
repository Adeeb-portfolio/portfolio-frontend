import React, { useId } from "react";

export interface AdminCheckboxProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  description?: string;
}

export const AdminCheckbox = React.forwardRef<
  HTMLInputElement,
  AdminCheckboxProps
>(({ label, description, id, ...props }, ref) => {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <label
      htmlFor={checkboxId}
      className="flex cursor-pointer items-start gap-3 rounded-sm border border-border bg-surface p-3.5 transition-colors hover:border-champagne"
    >
      <input
        ref={ref}
        id={checkboxId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded-sm border-border accent-navy"
        {...props}
      />
      <div className="space-y-0.5">
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {description ? (
          <span className="block text-xs text-foreground-secondary">
            {description}
          </span>
        ) : null}
      </div>
    </label>
  );
});

AdminCheckbox.displayName = "AdminCheckbox";
