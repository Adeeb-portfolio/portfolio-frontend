"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminSearch } from "@/components/admin/common/AdminSearch";
import { AdminFilters } from "@/components/admin/common/AdminFilters";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminSelect } from "@/components/admin/forms/AdminSelect";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminImagePreview } from "@/components/admin/forms/AdminImagePreview";
import { AdminFileUpload } from "@/components/admin/forms/AdminFileUpload";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/AdminDataTable";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import { uploadMultipleImages } from "@/services/admin/upload-service";
import {
  createProject,
  deleteProject,
  getProjects,
  setProjectFeatured,
  setProjectPublishedState,
  setProjectVisibility,
  updateProject,
} from "@/services/admin/projects-service";
import { adminProjectSchema } from "@/validators/admin";
import type { AdminProjectRecord } from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type ProjectFormValues = z.infer<typeof adminProjectSchema>;

const PAGE_SIZE = 8;
const CATEGORY_CHOICES = [
  "Full Stack Web",
  "MERN Stack",
  "AI & Data Science",
  "Frontend & UI",
  "Backend & APIs",
];

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<AdminProjectRecord[]>([]);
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
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [editorOpen, setEditorOpen] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editing, setEditing] = useState<AdminProjectRecord | null>(null);
  const [previewing, setPreviewing] = useState<AdminProjectRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminProjectRecord | null>(null);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    control,
    setError: setFormError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(adminProjectSchema),
  });

  const watchedTitle = useWatch({ control, name: "title" });
  const watchedCover = useWatch({ control, name: "coverImageUrl" });

  useEffect(() => {
    if (!editing && !slugTouched && watchedTitle) {
      setValue("slug", slugifyTitle(watchedTitle), { shouldValidate: false });
    }
  }, [watchedTitle, editing, slugTouched, setValue]);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProjects({
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        status:
          statusFilter === "published" || statusFilter === "draft"
            ? statusFilter
            : undefined,
        featured: statusFilter === "featured" ? "true" : undefined,
        sortBy: "displayOrder",
        order: sortDir,
      });
      setProjects(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load projects."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, sortDir]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProjects();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  const openCreate = () => {
    setEditing(null);
    setSlugTouched(false);
    reset({
      title: "",
      slug: "",
      shortDescription: "",
      fullDescription: "",
      coverImageUrl: "",
      galleryImagesText: "",
      technologiesText: "Next.js, TypeScript, Tailwind CSS",
      category: CATEGORY_CHOICES[0],
      githubUrl: "",
      liveDemoUrl: "",
      featured: false,
      status: "draft",
      visible: true,
      displayOrder: pagination.total + 1,
      startDate: "",
      completionDate: "",
    });
    setEditorOpen(true);
  };

  const openEdit = (record: AdminProjectRecord) => {
    setEditing(record);
    setSlugTouched(true);
    reset({
      title: record.title,
      slug: record.slug,
      shortDescription: record.shortDescription,
      fullDescription: record.fullDescription,
      coverImageUrl: record.coverImageUrl,
      galleryImagesText: record.galleryImages.join(", "),
      technologiesText: record.technologies.join(", "),
      category: record.category,
      githubUrl: record.githubUrl,
      liveDemoUrl: record.liveDemoUrl,
      featured: record.featured,
      status: record.status,
      visible: record.visible,
      displayOrder: record.displayOrder,
      startDate: record.startDate,
      completionDate: record.completionDate,
    });
    setEditorOpen(true);
  };

  const handleGalleryUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;

    if (files.length > 6) {
      showNotice("You can upload at most 6 gallery images per batch.", "error");
      return;
    }

    const allowedGalleryMimes = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ]);
    for (const file of files) {
      if (file.size === 0) {
        showNotice(`"${file.name}" is empty (0 bytes).`, "error");
        return;
      }
      if (!allowedGalleryMimes.has(file.type)) {
        showNotice(
          `"${file.name}" has unsupported format. Use JPEG, PNG, WebP, or AVIF.`,
          "error"
        );
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        showNotice(`"${file.name}" exceeds the 5 MB limit per image.`, "error");
        return;
      }
    }

    setGalleryUploading(true);
    try {
      const uploaded = await uploadMultipleImages(files);
      const existing = getValues("galleryImagesText")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const merged = [...existing, ...uploaded.map((u) => u.fileUrl)];
      setValue("galleryImagesText", merged.join(", "), { shouldDirty: true });
      showNotice(`Uploaded ${uploaded.length} gallery image(s). Save project to bind.`);
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Gallery upload failed.",
        "error"
      );
    } finally {
      setGalleryUploading(false);
    }
  };

  const onSubmit = async (values: ProjectFormValues) => {
    clearNotice();
    const technologies = values.technologiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const galleryImages = values.galleryImagesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: values.title,
      slug: values.slug,
      shortDescription: values.shortDescription,
      fullDescription: values.fullDescription,
      coverImageUrl: values.coverImageUrl,
      galleryImages,
      technologies,
      category: values.category,
      githubUrl: values.githubUrl,
      liveDemoUrl: values.liveDemoUrl,
      featured: values.featured,
      status: values.status,
      visible: values.visible,
      displayOrder: values.displayOrder,
      startDate: values.startDate,
      completionDate: values.completionDate,
    };

    try {
      if (editing) {
        await updateProject(editing.id, payload);
        showNotice(`Updated project "${values.title}".`);
      } else {
        await createProject(payload);
        showNotice(`Created project "${values.title}".`);
      }
      setEditorOpen(false);
      await loadProjects();
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        setFormError("slug", { message: err.message });
      }
      showNotice(
        err instanceof ApiClientError ? err.message : "Unable to save project.",
        "error"
      );
    }
  };

  const handleToggleFeatured = async (record: AdminProjectRecord) => {
    try {
      await setProjectFeatured(record.id, !record.featured);
      showNotice(`Updated featured flag for "${record.title}".`);
      await loadProjects();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to update featured flag.",
        "error"
      );
    }
  };

  const handleTogglePublish = async (record: AdminProjectRecord) => {
    const nextStatus = record.status === "published" ? "draft" : "published";
    try {
      await setProjectPublishedState(record.id, nextStatus);
      showNotice(`"${record.title}" is now ${nextStatus}.`);
      await loadProjects();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to update status.",
        "error"
      );
    }
  };

  const handleToggleVisibility = async (record: AdminProjectRecord) => {
    try {
      await setProjectVisibility(record.id, !record.visible);
      showNotice(
        `"${record.title}" visibility set to ${!record.visible ? "visible" : "hidden"}.`
      );
      await loadProjects();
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
      await deleteProject(deleting.id);
      showNotice(`Deleted "${deleting.title}".`);
      await loadProjects();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete project.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminProjectRecord>[] = [
    {
      key: "title",
      header: "Project",
      render: (row) => (
        <div className="space-y-1">
          <span className="font-semibold text-foreground">{row.title}</span>
          <p className="font-mono text-[11px] text-foreground-muted">
            /projects/{row.slug} · {row.category}
          </p>
        </div>
      ),
    },
    {
      key: "technologies",
      header: "Stack",
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {row.technologies.slice(0, 3).map((tech) => (
            <Badge key={tech} variant="default">
              {tech}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: "displayOrder",
      header: "Order",
      sortable: true,
      render: (row) => (
        <span className="font-mono text-xs text-foreground-secondary">
          #{row.displayOrder}
        </span>
      ),
    },
    {
      key: "status",
      header: "State",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <AdminStatusBadge status={row.status} />
          {row.featured ? <AdminStatusBadge status="featured" /> : null}
          {!row.visible ? <AdminStatusBadge status="hidden" /> : null}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleToggleFeatured(row)}
            title="Toggle Featured"
          >
            <Star
              className={`h-3.5 w-3.5 ${row.featured ? "fill-champagne text-champagne" : ""}`}
              aria-hidden="true"
            />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleToggleVisibility(row)}
            title={row.visible ? "Hide project" : "Show project"}
          >
            {row.visible ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => handleTogglePublish(row)}
          >
            <span className="font-mono text-[10px] uppercase">
              {row.status === "published" ? "Draft" : "Publish"}
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPreviewing(row)}
            title="Preview Project"
          >
            <Eye className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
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
        eyebrow="Portfolio Archive"
        title="Projects Management"
        description="Create, edit, publish, feature, filter, and manage project media."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadProjects}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="primary" size="md" onClick={openCreate}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Project</span>
            </Button>
          </div>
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
          placeholder="Search projects by title, technology, or category..."
        />
        <AdminFilters
          value={statusFilter}
          onChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          options={[
            { label: "All", value: "all" },
            { label: "Published", value: "published" },
            { label: "Draft", value: "draft" },
            { label: "Featured", value: "featured" },
          ]}
        />
      </div>

      <AdminDataTable
        rows={projects}
        columns={columns}
        getRowId={(row) => row.id}
        loading={loading}
        error={error}
        sortKey="displayOrder"
        sortDirection={sortDir}
        onSortChange={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
        page={pagination.page}
        totalPages={pagination.totalPages}
        totalItems={pagination.total}
        onPageChange={setPage}
      />

      <AdminModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Edit Project: ${editing.title}` : "Create Project"}
        size="xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="proj-title"
              label="Project Title"
              error={errors.title?.message}
              {...register("title")}
            />
            <Input
              id="proj-slug"
              label="Slug (Auto-generated, Editable)"
              error={errors.slug?.message}
              {...register("slug", {
                onChange: () => setSlugTouched(true),
              })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminSelect
              id="proj-category"
              label="Category"
              error={errors.category?.message}
              {...register("category")}
            >
              {CATEGORY_CHOICES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </AdminSelect>

            <AdminSelect
              id="proj-status"
              label="Publication Status"
              error={errors.status?.message}
              {...register("status")}
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </AdminSelect>

            <Input
              id="proj-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>

          <Textarea
            id="proj-short"
            label="Short Description"
            rows={2}
            error={errors.shortDescription?.message}
            {...register("shortDescription")}
          />

          <Textarea
            id="proj-full"
            label="Full Description"
            rows={4}
            error={errors.fullDescription?.message}
            {...register("fullDescription")}
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3">
              <AdminImagePreview
                src={watchedCover}
                alt="Project cover preview"
              />
              <Input
                id="proj-cover"
                label="Cover Image Path or URL"
                error={errors.coverImageUrl?.message}
                {...register("coverImageUrl")}
              />
              <AdminFileUpload
                label="Upload Cover Image"
                mode="image"
                onUploaded={({ file }) => {
                  setValue("coverImageUrl", file.fileUrl, { shouldDirty: true });
                  showNotice(`Cover image "${file.originalName}" uploaded.`);
                }}
                onError={(msg) => showNotice(msg, "error")}
              />
            </div>

            <div className="space-y-4">
              <Input
                id="proj-tech"
                label="Technologies (comma-separated)"
                error={errors.technologiesText?.message}
                {...register("technologiesText")}
              />
              <Input
                id="proj-gallery"
                label="Gallery Image URLs (comma-separated)"
                error={errors.galleryImagesText?.message}
                {...register("galleryImagesText")}
              />
              <div className="space-y-1.5">
                <label className="block font-mono text-xs uppercase tracking-wider text-foreground-secondary">
                  Upload Gallery Images
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  disabled={galleryUploading}
                  onChange={handleGalleryUpload}
                  className="block w-full text-xs text-foreground-secondary file:mr-3 file:rounded-sm file:border file:border-border file:bg-surface file:px-3 file:py-1.5 file:font-mono file:text-xs file:text-foreground hover:file:border-champagne"
                />
              </div>
              <Input
                id="proj-github"
                label="GitHub URL"
                error={errors.githubUrl?.message}
                {...register("githubUrl")}
              />
              <Input
                id="proj-demo"
                label="Live Demo URL"
                error={errors.liveDemoUrl?.message}
                {...register("liveDemoUrl")}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  id="proj-start"
                  label="Start Date (YYYY-MM-DD)"
                  placeholder="YYYY-MM-DD"
                  {...register("startDate")}
                />
                <Input
                  id="proj-end"
                  label="Completion Date (YYYY-MM-DD)"
                  placeholder="YYYY-MM-DD"
                  {...register("completionDate")}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <AdminCheckbox
              id="proj-featured"
              label="Featured Project"
              description="Highlight in the homepage architectural gallery."
              {...register("featured")}
            />
            <AdminCheckbox
              id="proj-visible"
              label="Visible"
              description="Allow rendering when published."
              {...register("visible")}
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditorOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={isSubmitting}>
              {editing ? "Save Project" : "Create Project"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminModal
        open={Boolean(previewing)}
        onClose={() => setPreviewing(null)}
        title={previewing?.title ?? "Project Preview"}
        description={`/projects/${previewing?.slug ?? ""}`}
        size="lg"
      >
        {previewing ? (
          <div className="space-y-4">
            <AdminImagePreview
              src={previewing.coverImageUrl}
              alt={previewing.title}
            />
            <div className="flex flex-wrap gap-2">
              <AdminStatusBadge status={previewing.status} />
              <Badge variant="champagne">{previewing.category}</Badge>
            </div>
            <p className="text-sm text-foreground-secondary">
              {previewing.fullDescription}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {previewing.technologies.map((tech) => (
                <Badge key={tech} variant="default">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.title}
        description="This permanently deletes the project record from MongoDB."
      />
    </div>
  );
}
