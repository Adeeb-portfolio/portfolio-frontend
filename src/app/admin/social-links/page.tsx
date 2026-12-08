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
  createSocialLink,
  deleteSocialLink,
  getSocialLinks,
  updateSocialLink,
} from "@/services/admin/engagement-service";
import { adminSocialLinkSchema } from "@/validators/admin";
import type { AdminSocialLinkRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type SocialFormValues = z.infer<typeof adminSocialLinkSchema>;

export default function AdminSocialLinksPage() {
  const [rows, setRows] = useState<AdminSocialLinkRecord[]>([]);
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
  const [editing, setEditing] = useState<AdminSocialLinkRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminSocialLinkRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SocialFormValues>({
    resolver: zodResolver(adminSocialLinkSchema),
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getSocialLinks({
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
          : "Failed to load social links."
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
      platform: "",
      url: "",
      iconName: "Globe",
      displayOrder: pagination.total + 1,
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminSocialLinkRecord) => {
    setEditing(record);
    reset(record);
    setModalOpen(true);
  };

  const onSubmit = async (values: SocialFormValues) => {
    clearNotice();
    try {
      if (editing) {
        await updateSocialLink(editing.id, values);
        showNotice(`Updated "${values.platform}" link.`);
      } else {
        await createSocialLink(values);
        showNotice(`Added "${values.platform}" link.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save social link.",
        "error"
      );
    }
  };

  const handleToggleVisible = async (record: AdminSocialLinkRecord) => {
    try {
      await updateSocialLink(record.id, { visible: !record.visible });
      showNotice(`Updated visibility for "${record.platform}".`);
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
      await deleteSocialLink(deleting.id);
      showNotice(`Deleted "${deleting.platform}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete social link.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminSocialLinkRecord>[] = [
    {
      key: "platform",
      header: "Platform",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.platform}</p>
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
      key: "visible",
      header: "Visibility",
      render: (row) => (
        <AdminStatusBadge status={row.visible ? "visible" : "hidden"} />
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
        eyebrow="Channels"
        title="Social Links Management"
        description="Manage public profile URLs, display ordering, icons, and visibility."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadData}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Social Link</span>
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
          placeholder="Search platform or URL..."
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
        title={editing ? `Edit: ${editing.platform}` : "Add Social Link"}
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            id="social-platform"
            label="Platform Name"
            error={errors.platform?.message}
            {...register("platform")}
          />
          <Input
            id="social-url"
            label="URL"
            error={errors.url?.message}
            {...register("url")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="social-icon"
              label="Icon Name"
              error={errors.iconName?.message}
              {...register("iconName")}
            />
            <Input
              id="social-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>
          <AdminCheckbox
            id="social-visible"
            label="Visible on Portfolio"
            {...register("visible")}
          />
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
              {editing ? "Update Social Link" : "Create Social Link"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.platform}
        description="This permanently deletes the social link from MongoDB."
      />
    </div>
  );
}
