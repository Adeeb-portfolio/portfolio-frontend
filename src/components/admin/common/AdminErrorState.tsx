import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface AdminErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function AdminErrorState({
  title = "Unable to load data",
  message,
  onRetry,
}: AdminErrorStateProps) {
  return (
    <Card elevated className="border-danger/40 p-8 space-y-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="editorial-heading text-2xl font-semibold text-foreground">
            {title}
          </h3>
          <p className="text-sm text-foreground-secondary">{message}</p>
        </div>
      </div>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </Card>
  );
}
