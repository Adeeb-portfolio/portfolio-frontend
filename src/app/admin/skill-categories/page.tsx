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
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  createSkillCategory,
  deleteSkillCategory,
  getSkillCategories,
  updateSkillCategory,
} from "@/services/admin/skills-service";
import { adminSkillCategorySchema } from "@/validators/admin";
import type { AdminSkillCategoryRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type CategoryFormValues = z.infer<typeof adminSkillCategorySchema>;

export default function AdminSkillCategoriesPage() {
  const [categories, setCategories] = useState<AdminSkillCategoryRecord[]>([]);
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
  const [editing, setEditing] = useState<AdminSkillCategoryRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminSkillCategoryRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(adminSkillCategorySchema),
  });

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getSkillCategories({
        page,
        limit: 20,
        search: search || undefined,
      });
      setCategories(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load skill categories."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCategories();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: "",
      description: "",
      iconName: "FolderTree",
      displayOrder: pagination.total + 1,
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminSkillCategoryRecord) => {
    setEditing(record);
    reset({
      name: record.name,
      description: record.description,
      iconName: record.iconName,
      displayOrder: record.displayOrder,
      visible: record.visible,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    clearNotice();
    try {
      if (editing) {
        await updateSkillCategory(editing.id, values);
        showNotice(`Updated category "${values.name}".`);
      } else {
        await createSkillCategory(values);
        showNotice(`Created category "${values.name}".`);
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save category.",
        "error"
      );
    }
  };

  const handleToggleVisible = async (record: AdminSkillCategoryRecord) => {
    try {
      await updateSkillCategory(record.id, { visible: !record.visible });
      showNotice(`Updated visibility for "${record.name}".`);
      await loadCategories();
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
      await deleteSkillCategory(deleting.id);
      showNotice(`Deleted category "${deleting.name}".`);
      await loadCategories();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete category.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminSkillCategoryRecord>[] = [
    {
      key: "name",
      header: "Category",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.name}</p>
          <p className="text-xs text-foreground-secondary">{row.description}</p>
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
        eyebrow="Taxonomy"
        title="Skill Categories"
        description="Organize technical skill groupings. Categories with linked skills cannot be deleted."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadCategories}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Category</span>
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
          placeholder="Search skill categories..."
        />
      </div>

      <AdminDataTable
        rows={categories}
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
        title={editing ? `Edit Category: ${editing.name}` : "Add Skill Category"}
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            id="cat-name"
            label="Category Name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Textarea
            id="cat-desc"
            label="Description"
            rows={3}
            error={errors.description?.message}
            {...register("description")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="cat-icon"
              label="Icon Name"
              error={errors.iconName?.message}
              {...register("iconName")}
            />
            <Input
              id="cat-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>
          <AdminCheckbox
            id="cat-visible"
            label="Visible Category"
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
              {editing ? "Update Category" : "Create Category"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.name}
        description="Categories with linked skills will be protected and rejected with a conflict message."
      />
    </div>
  );
}
