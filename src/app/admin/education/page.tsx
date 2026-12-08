"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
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
  createEducationRecord,
  deleteEducationRecord,
  getEducationRecords,
  updateEducationRecord,
} from "@/services/admin/career-service";
import { adminEducationSchema } from "@/validators/admin";
import type { AdminEducationRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type EducationFormValues = z.infer<typeof adminEducationSchema>;

export default function AdminEducationPage() {
  const [rows, setRows] = useState<AdminEducationRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminEducationRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminEducationRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EducationFormValues>({
    resolver: zodResolver(adminEducationSchema),
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEducationRecords({
        page,
        limit: 10,
        search: search || undefined,
      });
      setRows(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load education records."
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
      institution: "",
      university: "",
      degree: "",
      fieldOfStudy: "",
      startYear: "",
      endYear: "",
      description: "",
      displayOrder: pagination.total + 1,
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminEducationRecord) => {
    setEditing(record);
    reset(record);
    setModalOpen(true);
  };

  const onSubmit = async (values: EducationFormValues) => {
    clearNotice();
    try {
      if (editing) {
        await updateEducationRecord(editing.id, values);
        showNotice(`Updated education "${values.degree}".`);
      } else {
        await createEducationRecord(values);
        showNotice(`Added education "${values.degree}".`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save education.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteEducationRecord(deleting.id);
      showNotice(`Deleted "${deleting.degree}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete education.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminEducationRecord>[] = [
    {
      key: "degree",
      header: "Degree & Institution",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.degree}</p>
          <p className="text-xs text-foreground-secondary">
            {row.institution} · {row.university}
          </p>
        </div>
      ),
    },
    {
      key: "years",
      header: "Duration",
      render: (row) => (
        <span className="font-mono text-xs text-foreground">
          {row.startYear} — {row.endYear}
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
        eyebrow="Academics"
        title="Education Management"
        description="Manage academic qualifications, institutions, universities, and display order."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadData}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Education</span>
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
          placeholder="Search degree, institution, or university..."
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
        title={editing ? `Edit: ${editing.degree}` : "Add Education Entry"}
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="edu-degree"
              label="Degree"
              error={errors.degree?.message}
              {...register("degree")}
            />
            <Input
              id="edu-field"
              label="Field of Study"
              error={errors.fieldOfStudy?.message}
              {...register("fieldOfStudy")}
            />
          </div>

          <Input
            id="edu-institution"
            label="Institution"
            error={errors.institution?.message}
            {...register("institution")}
          />

          <Input
            id="edu-university"
            label="University"
            error={errors.university?.message}
            {...register("university")}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="edu-start"
              label="Start Year"
              error={errors.startYear?.message}
              {...register("startYear")}
            />
            <Input
              id="edu-end"
              label="End Year"
              error={errors.endYear?.message}
              {...register("endYear")}
            />
            <Input
              id="edu-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>

          <Textarea
            id="edu-desc"
            label="Description"
            rows={3}
            error={errors.description?.message}
            {...register("description")}
          />

          <AdminCheckbox
            id="edu-visible"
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
              {editing ? "Update Education" : "Create Education"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.degree}
        description="This permanently deletes the education record from MongoDB."
      />
    </div>
  );
}
