"use client";

import React from "react";
import { ArrowUpDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { AdminPagination } from "@/components/admin/common/AdminPagination";
import { AdminEmptyState } from "@/components/admin/common/AdminEmptyState";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";

export interface AdminColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface AdminDataTableProps<T> {
  rows: T[];
  columns: AdminColumn<T>[];
  getRowId: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  sortKey?: string;
  sortDirection?: "asc" | "desc";
  onSortChange?: (key: string) => void;
  page?: number;
  totalPages?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  renderMobileCard?: (row: T) => React.ReactNode;
}

export function AdminDataTable<T>({
  rows,
  columns,
  getRowId,
  loading = false,
  error = null,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria, or add a new record.",
  emptyAction,
  sortKey,
  sortDirection,
  onSortChange,
  page = 1,
  totalPages = 1,
  totalItems,
  onPageChange,
  renderMobileCard,
}: AdminDataTableProps<T>) {
  if (loading) {
    return <AdminLoadingState />;
  }

  if (error) {
    return <AdminErrorState message={error} />;
  }

  if (rows.length === 0) {
    return (
      <AdminEmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card elevated className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-background-secondary/70">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-foreground-secondary ${col.className ?? ""}`}
                  >
                    {col.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(col.key)}
                        className="inline-flex items-center gap-1.5 hover:text-foreground cursor-pointer"
                      >
                        <span>{col.header}</span>
                        <ArrowUpDown
                          className={`h-3 w-3 ${sortKey === col.key ? "text-gold" : "opacity-50"}`}
                          aria-hidden="true"
                        />
                        {sortKey === col.key ? (
                          <span className="sr-only">({sortDirection})</span>
                        ) : null}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr
                  key={getRowId(row)}
                  className="transition-colors hover:bg-background/60"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 align-middle text-foreground ${col.className ?? ""}`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 md:hidden">
        {rows.map((row) => (
          <Card key={getRowId(row)} elevated className="p-4">
            {renderMobileCard ? (
              renderMobileCard(row)
            ) : (
              <div className="space-y-2.5">
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className="flex items-start justify-between gap-3 border-b border-border/60 pb-2 last:border-b-0 last:pb-0"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                      {col.header}
                    </span>
                    <div className="min-w-0 break-words text-right text-sm">
                      {col.render(row)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      {onPageChange ? (
        <AdminPagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems ?? rows.length}
          onPageChange={onPageChange}
        />
      ) : null}
    </div>
  );
}
