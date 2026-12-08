"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminSearch } from "@/components/admin/common/AdminSearch";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminImagePreview } from "@/components/admin/forms/AdminImagePreview";
import { AdminFileUpload } from "@/components/admin/forms/AdminFileUpload";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/AdminDataTable";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  createCertification,
  deleteCertification,
  getCertifications,
  updateCertification,
} from "@/services/admin/career-service";
import { adminCertificationSchema } from "@/validators/admin";
import type { AdminCertificationRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type CertFormValues = z.infer<typeof adminCertificationSchema>;

export default function AdminCertificationsPage() {
  const [rows, setRows] = useState<AdminCertificationRecord[]>([]);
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
  const [editing, setEditing] = useState<AdminCertificationRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminCertificationRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CertFormValues>({
    resolver: zodResolver(adminCertificationSchema),
  });

  const watchedImg = useWatch({ control, name: "certificateImageUrl" });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getCertifications({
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
          : "Failed to load certifications."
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
      name: "",
      issuingOrganization: "",
      issueDate: "",
      expiryDate: "",
      credentialId: "",
      credentialUrl: "",
      certificateImageUrl: "",
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminCertificationRecord) => {
    setEditing(record);
    reset(record);
    setModalOpen(true);
  };

  const onSubmit = async (values: CertFormValues) => {
    clearNotice();
    try {
      if (editing) {
        await updateCertification(editing.id, values);
        showNotice(`Updated certification "${values.name}".`);
      } else {
        await createCertification(values);
        showNotice(`Added certification "${values.name}".`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError
          ? err.message
          : "Failed to save certification.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteCertification(deleting.id);
      showNotice(`Deleted "${deleting.name}".`);
      await loadData();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError
          ? err.message
          : "Failed to delete certification.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminCertificationRecord>[] = [
    {
      key: "name",
      header: "Certificate",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.name}</p>
          <p className="text-xs text-foreground-secondary">
            {row.issuingOrganization}
          </p>
        </div>
      ),
    },
    {
      key: "issueDate",
      header: "Issued",
      render: (row) => (
        <span className="font-mono text-xs text-foreground">{row.issueDate}</span>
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
        eyebrow="Credentials"
        title="Certifications Management"
        description="Manage verified certificates, issuing organizations, credential IDs, and verification URLs."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadData}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Certification</span>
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
          placeholder="Search certifications..."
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
        emptyTitle="No Verified Certifications Added"
        emptyDescription="Add a verified certification to display it on the public portfolio."
      />

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit: ${editing.name}` : "Add Certification"}
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            id="cert-name"
            label="Certificate Name"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            id="cert-org"
            label="Issuing Organization"
            error={errors.issuingOrganization?.message}
            {...register("issuingOrganization")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="cert-issue"
              label="Issue Date"
              placeholder="e.g. June 2026"
              error={errors.issueDate?.message}
              {...register("issueDate")}
            />
            <Input
              id="cert-expiry"
              label="Expiry Date (Optional)"
              error={errors.expiryDate?.message}
              {...register("expiryDate")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="cert-id"
              label="Credential ID"
              error={errors.credentialId?.message}
              {...register("credentialId")}
            />
            <Input
              id="cert-url"
              label="Credential URL"
              error={errors.credentialUrl?.message}
              {...register("credentialUrl")}
            />
          </div>

          <AdminImagePreview src={watchedImg} alt="Certificate image preview" />
          <Input
            id="cert-img"
            label="Certificate Image URL"
            error={errors.certificateImageUrl?.message}
            {...register("certificateImageUrl")}
          />
          <AdminFileUpload
            label="Upload Certificate Image"
            mode="image"
            onUploaded={({ file }) => {
              setValue("certificateImageUrl", file.fileUrl, { shouldDirty: true });
              showNotice(`Uploaded "${file.originalName}".`);
            }}
            onError={(msg) => showNotice(msg, "error")}
          />

          <AdminCheckbox
            id="cert-visible"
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
              {editing ? "Update Certification" : "Create Certification"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.name}
        description="This permanently deletes the certification record from MongoDB."
      />
    </div>
  );
}
