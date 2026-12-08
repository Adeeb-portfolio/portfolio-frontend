import { cn } from "@/lib/utils";

type StatusKind =
  | "published"
  | "draft"
  | "visible"
  | "hidden"
  | "featured"
  | "read"
  | "unread"
  | "demo";

const STATUS_STYLES: Record<StatusKind, string> = {
  published: "border-success/40 bg-success/10 text-success",
  draft: "border-warning/40 bg-warning/10 text-warning",
  visible: "border-navy/30 bg-navy/10 text-navy dark:border-champagne/40 dark:bg-champagne/10 dark:text-champagne",
  hidden: "border-border bg-background-secondary text-foreground-muted",
  featured: "border-champagne bg-champagne/20 text-foreground",
  read: "border-border bg-background-secondary text-foreground-secondary",
  unread: "border-champagne bg-champagne text-navy-deep font-semibold",
  demo: "border-border bg-surface text-foreground-muted",
};

interface AdminStatusBadgeProps {
  status: StatusKind;
  label?: string;
  className?: string;
}

export function AdminStatusBadge({
  status,
  label,
  className,
}: AdminStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest",
        STATUS_STYLES[status],
        className
      )}
    >
      {label ?? status}
    </span>
  );
}
