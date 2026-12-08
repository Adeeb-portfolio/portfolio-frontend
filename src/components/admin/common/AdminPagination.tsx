"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface AdminPaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function AdminPagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: AdminPaginationProps) {
  if (totalPages <= 1) {
    return (
      <div className="flex items-center justify-between border-t border-border pt-4 font-mono text-xs text-foreground-muted">
        <span>{totalItems} total record(s)</span>
        <span>Page 1 of 1</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
      <p className="font-mono text-xs uppercase tracking-wider text-foreground-muted">
        {totalItems} records · Page {page} of {totalPages}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-champagne disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-champagne disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
