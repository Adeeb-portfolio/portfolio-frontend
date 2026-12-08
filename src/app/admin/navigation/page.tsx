"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminSearch } from "@/components/admin/common/AdminSearch";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/AdminDataTable";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  createNavigationItem,
  deleteNavigationItem,
  getNavigationItems,
  updateNavigationItem,
} from "@/services/admin/content-service";
import { adminNavigationSchema } from "@/validators/admin";
import type { AdminNavigationRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type NavFormValues = z.infer<typeof adminNavigationSchema>;

export default function AdminNavigationPage() {
  const [rows, setRows] = useState<AdminNavigationRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminNavigationRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminNavigationRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NavFormValues>({
    resolver: zodResolver(adminNavigationSchema),
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getNavigationItems({
        page,
        limit: 20,
        search: search || undefined,
      });
      setRows(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load navigation."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    reset({
      label: "",
      url: "/",
      displayOrder: pagination.total + 1,
      visible: true,
      isExternal: false,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminNavigationRecord) => {
    setEditing(record);
    reset(record);
    setModalOpen(true);
  };

  const onSubmit = async (values: NavFormValues) => {
    clearNotice();
    try {
      if (editing) {
        await updateNavigationItem(editing.id, values);
        showNotice(`Updated navigation link "${values.label}".`);
      } else {
        await createNavigationItem(values);
        showNotice(`Added navigation link "${values.label}".`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError
          ? err.message
          : "Failed to save navigation item.",
        "error"
      );
    }
  };

  const handleToggleVisible = async (record: AdminNavigationRecord) => {
    try {
      await updateNavigationItem(record.id, { visible: !record.visible });
      showNotice(`Updated visibility for "${record.label}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to update visibility.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteNavigationItem(deleting.id);
      showNotice(`Deleted "${deleting.label}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError
          ? err.message
          : "Failed to delete navigation item.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminNavigationRecord>[] = [
    {
      key: "label",
      header: "Navigation Item",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.label}</p>
          <p className="font-mono text-[11px] text-foreground-muted">{row.url}</p>
        </div>
      ),
    },
    {
      key: "order",
      header: "Order",
      render: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          #{row.displayOrder}
        </span>
      ),
    },
    {
      key: "flags",
      header: "Status",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <AdminStatusBadge status={row.visible ? "visible" : "hidden"} />
          {row.isExternal ? (
            <AdminStatusBadge status="demo" label="External" />
          ) : null}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleToggleVisible(row)}
          >
            {row.visible ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => openEdit(row)}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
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
        eyebrow="Settings"
        title="Navigation Management"
        description="Manage public navbar links, display order, visibility, and external link flags."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadData}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Nav Item</span>
            </Button>
          </div>
        }
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <div className="rounded-sm border border-border bg-surface p-4">
        <AdminSearch
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          placeholder="Search navigation label or route..."
        />
      </div>

      <AdminDataTable
        rows={rows}
        columns={columns}
        getRowId={(row) => row.id}
        loading={loading}
        error={error}
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        onPageChange={setPage}
      />

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit: ${editing.label}` : "Add Navigation Item"}
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            id="nav-label"
            label="Label"
            error={errors.label?.message}
            {...register("label")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="nav-url"
              label="Route or URL"
              error={errors.url?.message}
              {...register("url")}
            />
            <Input
              id="nav-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <AdminCheckbox
              id="nav-visible"
              label="Visible in Navbar"
              {...register("visible")}
            />
            <AdminCheckbox
              id="nav-external"
              label="External Link"
              {...register("isExternal")}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {editing ? "Update Item" : "Create Item"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.label}
        description="This permanently deletes the navigation item from MongoDB."
      />
    </div>
  );
}
