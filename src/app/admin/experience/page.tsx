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
  createExperience,
  deleteExperience,
  getExperiences,
  updateExperience,
} from "@/services/admin/career-service";
import { adminExperienceSchema } from "@/validators/admin";
import type { AdminExperienceRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type ExperienceFormValues = z.infer<typeof adminExperienceSchema>;

export default function AdminExperiencePage() {
  const [rows, setRows] = useState<AdminExperienceRecord[]>([]);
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
  const [editing, setEditing] = useState<AdminExperienceRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminExperienceRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(adminExperienceSchema),
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getExperiences({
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
          : "Failed to load experiences."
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
      companyName: "",
      jobTitle: "",
      employmentType: "Full-time",
      location: "",
      startDate: "",
      endDate: "",
      currentlyWorking: false,
      responsibilitiesText: "",
      technologiesText: "",
      displayOrder: pagination.total + 1,
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminExperienceRecord) => {
    setEditing(record);
    reset({
      companyName: record.companyName,
      jobTitle: record.jobTitle,
      employmentType: record.employmentType,
      location: record.location,
      startDate: record.startDate,
      endDate: record.endDate,
      currentlyWorking: record.currentlyWorking,
      responsibilitiesText: record.responsibilities.join("\n"),
      technologiesText: record.technologies.join(", "),
      displayOrder: record.displayOrder,
      visible: record.visible,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ExperienceFormValues) => {
    clearNotice();
    const payload = {
      companyName: values.companyName,
      jobTitle: values.jobTitle,
      employmentType: values.employmentType,
      location: values.location,
      startDate: values.startDate,
      endDate: values.currentlyWorking ? "Present" : values.endDate,
      currentlyWorking: values.currentlyWorking,
      responsibilities: values.responsibilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: values.technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      displayOrder: values.displayOrder,
      visible: values.visible,
    };

    try {
      if (editing) {
        await updateExperience(editing.id, payload);
        showNotice(`Updated experience at ${values.companyName}.`);
      } else {
        await createExperience(payload);
        showNotice(`Added experience at ${values.companyName}.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save experience.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteExperience(deleting.id);
      showNotice(`Deleted "${deleting.companyName}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete experience.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminExperienceRecord>[] = [
    {
      key: "company",
      header: "Role & Company",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.jobTitle}</p>
          <p className="text-xs text-foreground-secondary">
            {row.companyName} · {row.employmentType}
          </p>
        </div>
      ),
    },
    {
      key: "dates",
      header: "Timeline",
      render: (row) => (
        <div className="text-xs">
          <p className="font-mono text-foreground">
            {row.startDate} — {row.currentlyWorking ? "Present" : row.endDate}
          </p>
          <p className="text-foreground-muted">{row.location}</p>
        </div>
      ),
    },
    {
      key: "status",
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
        eyebrow="Career"
        title="Experience Management"
        description="Manage work experience records, timelines, responsibilities, and ordering."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadData}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Experience</span>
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
          placeholder="Search company, role, or location..."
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
        title={editing ? `Edit: ${editing.companyName}` : "Add Experience Entry"}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="exp-company"
              label="Company Name"
              error={errors.companyName?.message}
              {...register("companyName")}
            />
            <Input
              id="exp-title"
              label="Job Title"
              error={errors.jobTitle?.message}
              {...register("jobTitle")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="exp-type"
              label="Employment Type"
              error={errors.employmentType?.message}
              {...register("employmentType")}
            />
            <Input
              id="exp-location"
              label="Location"
              error={errors.location?.message}
              {...register("location")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="exp-start"
              label="Start Date"
              placeholder="May 2026"
              error={errors.startDate?.message}
              {...register("startDate")}
            />
            <Input
              id="exp-end"
              label="End Date"
              placeholder="Present"
              error={errors.endDate?.message}
              {...register("endDate")}
            />
            <Input
              id="exp-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>

          <AdminCheckbox
            id="exp-current"
            label="Currently Working Here"
            {...register("currentlyWorking")}
          />

          <Textarea
            id="exp-resp"
            label="Responsibilities (one per line)"
            rows={3}
            error={errors.responsibilitiesText?.message}
            {...register("responsibilitiesText")}
          />

          <Input
            id="exp-tech"
            label="Technologies (comma-separated)"
            error={errors.technologiesText?.message}
            {...register("technologiesText")}
          />

          <AdminCheckbox
            id="exp-visible"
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
              {editing ? "Update Experience" : "Create Experience"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.companyName}
        description="This permanently deletes the experience record from MongoDB."
      />
    </div>
  );
}
