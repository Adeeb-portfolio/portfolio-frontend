"use client";

import { AlertTriangle } from "lucide-react";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { Button } from "@/components/ui/Button";

interface AdminConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  itemName?: string;
  description?: string;
  confirmLabel?: string;
}

export function AdminConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  itemName,
  description,
  confirmLabel = "Delete Record",
}: AdminConfirmDialogProps) {
  return (
    <AdminModal open={open} onClose={onClose} title={title} size="md">
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-sm border border-danger/30 bg-danger/10 p-4">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-danger"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm text-foreground">
            <p className="font-medium">
              {itemName
                ? `Delete "${itemName}" permanently?`
                : "Are you sure you want to delete this record?"}
            </p>
            <p className="text-xs text-foreground-secondary">
              {description ??
                "This action permanently removes the record from the CMS database and cannot be undone."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex items-center justify-center rounded-sm border border-danger bg-danger px-4 py-2 text-xs font-medium uppercase tracking-wider text-white transition-opacity hover:opacity-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
