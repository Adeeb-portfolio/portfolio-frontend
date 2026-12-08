import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { ApiNoticeState } from "@/hooks/admin/useApiNotice";

interface AdminStatusAlertProps {
  notice: ApiNoticeState | null;
  onDismiss?: () => void;
}

export function AdminStatusAlert({ notice, onDismiss }: AdminStatusAlertProps) {
  if (!notice) return null;

  const toneStyles =
    notice.tone === "error"
      ? "border-danger/40 bg-danger/10"
      : notice.tone === "success"
        ? "border-success/40 bg-success/10"
        : "border-champagne/60 bg-champagne/10";

  const Icon =
    notice.tone === "error"
      ? AlertCircle
      : notice.tone === "success"
        ? CheckCircle2
        : Info;

  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`flex items-start justify-between gap-3 rounded-sm border px-4 py-3 text-xs text-foreground ${toneStyles}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            notice.tone === "error"
              ? "text-danger"
              : notice.tone === "success"
                ? "text-success"
                : "text-gold"
          }`}
          aria-hidden="true"
        />
        <p className="leading-relaxed">{notice.message}</p>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="text-foreground-muted hover:text-foreground cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
