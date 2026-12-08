"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, Eye, MailCheck, MailOpen, RefreshCw, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminSearch } from "@/components/admin/common/AdminSearch";
import { AdminFilters } from "@/components/admin/common/AdminFilters";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/AdminDataTable";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  deleteContactMessage,
  getContactMessages,
  updateContactMessageStatus,
} from "@/services/admin/engagement-service";
import type { AdminContactMessageRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";

const PAGE_SIZE = 10;

export default function AdminContactMessagesPage() {
  const [messages, setMessages] = useState<AdminContactMessageRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<AdminContactMessageRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminContactMessageRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getContactMessages({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        sortBy: "receivedAt",
        order: "desc",
      });
      setMessages(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load contact messages."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleOpenMessage = async (record: AdminContactMessageRecord) => {
    setViewing(record);
    if (record.status === "unread") {
      try {
        const updated = await updateContactMessageStatus(record.id, "read");
        setViewing(updated);
        await loadData();
      } catch {
        // Keep modal open even if status update fails
      }
    }
  };

  const handleSetStatus = async (
    record: AdminContactMessageRecord,
    status: "unread" | "read" | "archived"
  ) => {
    try {
      await updateContactMessageStatus(record.id, status);
      showNotice(`Marked message from "${record.senderName}" as ${status}.`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to update status.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteContactMessage(deleting.id);
      showNotice(`Deleted message "${deleting.subject}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete message.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminContactMessageRecord>[] = [
    {
      key: "sender",
      header: "Sender",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.senderName}</p>
          <p className="font-mono text-[11px] text-foreground-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: "subject",
      header: "Subject & Preview",
      render: (row) => (
        <div className="max-w-md space-y-0.5">
          <p className="font-medium text-foreground">{row.subject}</p>
          <p className="line-clamp-1 text-xs text-foreground-secondary">
            {row.message}
          </p>
        </div>
      ),
    },
    {
      key: "receivedDate",
      header: "Date",
      render: (row) => (
        <span className="font-mono text-xs text-foreground-muted">
          {row.receivedDate}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <AdminStatusBadge
          status={row.status === "unread" ? "unread" : "read"}
          label={row.status}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              handleSetStatus(row, row.status === "unread" ? "read" : "unread")
            }
            title={row.status === "unread" ? "Mark as read" : "Mark as unread"}
          >
            {row.status === "unread" ? (
              <MailCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>
          {row.status !== "archived" ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleSetStatus(row, "archived")}
              title="Archive message"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleOpenMessage(row)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Inspect</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeleting(row)}
            className="text-danger hover:bg-danger/10"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Inbox"
        title="Contact Messages"
        description="Inspect visitor inquiries submitted through the public contact form."
        actions={
          <Button type="button" variant="outline" size="md" onClick={loadData}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        }
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <div className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-4">
        <AdminSearch
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search sender, email, subject, or message..."
        />
        <AdminFilters
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          options={[
            { label: "All", value: "all" },
            { label: "Unread", value: "unread" },
            { label: "Read", value: "read" },
            { label: "Archived", value: "archived" },
          ]}
        />
      </div>

      <AdminDataTable
        rows={messages}
        columns={columns}
        getRowId={(row) => row.id}
        loading={loading}
        error={error}
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        onPageChange={setPage}
        emptyTitle="Inbox Empty"
        emptyDescription="No contact messages match the current filter."
      />

      <AdminModal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.subject ?? "Message Detail"}
        description={
          viewing
            ? `From ${viewing.senderName} (${viewing.email}) · ${viewing.receivedDate}`
            : undefined
        }
      >
        {viewing ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AdminStatusBadge
                status={viewing.status === "unread" ? "unread" : "read"}
                label={viewing.status}
              />
            </div>
            <div className="rounded-sm border border-border bg-background p-4 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {viewing.message}
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setViewing(null)}
              >
                Close
              </Button>
            </div>
          </div>
        ) : null}
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.subject}
        description="This permanently deletes the message from MongoDB."
      />
    </div>
  );
}
