import { Card } from "@/components/ui/Card";

export function AdminLoadingState({ label = "Loading module records..." }: { label?: string }) {
  return (
    <Card elevated className="p-8 space-y-4" aria-busy="true">
      <div className="h-4 w-40 animate-pulse rounded-sm bg-background-secondary" />
      <div className="space-y-2.5">
        <div className="h-10 w-full animate-pulse rounded-sm bg-background-secondary" />
        <div className="h-10 w-full animate-pulse rounded-sm bg-background-secondary" />
        <div className="h-10 w-3/4 animate-pulse rounded-sm bg-background-secondary" />
      </div>
      <p className="font-mono text-xs uppercase tracking-wider text-foreground-muted">
        {label}
      </p>
    </Card>
  );
}
