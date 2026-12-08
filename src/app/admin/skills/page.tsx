"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminSearch } from "@/components/admin/common/AdminSearch";
import { AdminFilters } from "@/components/admin/common/AdminFilters";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminSelect } from "@/components/admin/forms/AdminSelect";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/AdminDataTable";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { SkillIcon } from "@/components/portfolio/SkillIcon";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  createSkill,
  deleteSkill,
  getSkillCategories,
  getSkills,
  updateSkill,
} from "@/services/admin/skills-service";
import { adminSkillSchema } from "@/validators/admin";
import type {
  AdminSkillCategoryRecord,
  AdminSkillRecord,
} from "@/types/admin";
import type { PaginationMeta } from "@/types";
import type { z } from "zod";

type SkillFormValues = z.infer<typeof adminSkillSchema>;

const PAGE_SIZE = 10;
const SKILL_ICON_OPTIONS = [
  "Layers",
  "Atom",
  "Palette",
  "Server",
  "Workflow",
  "Network",
  "Code2",
  "Braces",
  "Terminal",
  "Database",
  "Table",
  "BarChart3",
  "BrainCircuit",
  "Sparkles",
  "GitBranch",
  "Wrench",
];

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<AdminSkillRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [categories, setCategories] = useState<AdminSkillCategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminSkillRecord | null>(null);
  const [deleting, setDeleting] = useState<AdminSkillRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SkillFormValues>({
    resolver: zodResolver(adminSkillSchema),
  });

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [skillRes, catRes] = await Promise.all([
        getSkills({
          page,
          limit: PAGE_SIZE,
          search: search || undefined,
          category: categoryFilter === "all" ? undefined : categoryFilter,
          sortBy: "displayOrder",
          order: sortDir,
        }),
        getSkillCategories({ limit: 50 }),
      ]);
      setSkills(skillRes.items);
      setPagination(skillRes.pagination);
      setCategories(catRes.items);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load skills."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, sortDir]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadSkills();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadSkills]);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: "",
      categoryId: categories[0]?.id ?? "",
      description: "",
      iconName: "Code2",
      proficiencyLevel: "",
      featured: false,
      displayOrder: pagination.total + 1,
      visible: true,
    });
    setModalOpen(true);
  };

  const openEdit = (record: AdminSkillRecord) => {
    setEditing(record);
    reset({
      name: record.name,
      categoryId: record.categoryId,
      description: record.description,
      iconName: record.iconName,
      proficiencyLevel: record.proficiencyLevel ?? "",
      featured: record.featured,
      displayOrder: record.displayOrder,
      visible: record.visible,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: SkillFormValues) => {
    clearNotice();
    try {
      if (editing) {
        await updateSkill(editing.id, values);
        showNotice(`Updated skill "${values.name}".`);
      } else {
        await createSkill({
          ...values,
          proficiencyLevel: values.proficiencyLevel ?? "",
        });
        showNotice(`Created skill "${values.name}".`);
      }
      setModalOpen(false);
      await loadSkills();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save skill.",
        "error"
      );
    }
  };

  const handleToggleVisibility = async (record: AdminSkillRecord) => {
    try {
      await updateSkill(record.id, { visible: !record.visible });
      showNotice(
        `"${record.name}" visibility set to ${!record.visible ? "visible" : "hidden"}.`
      );
      await loadSkills();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to update visibility.",
        "error"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteSkill(deleting.id);
      showNotice(`Deleted "${deleting.name}".`);
      await loadSkills();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete skill.",
        "error"
      );
    }
  };

  const columns: AdminColumn<AdminSkillRecord>[] = [
    {
      key: "name",
      header: "Skill",
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-border bg-background-secondary">
            <SkillIcon
              name={row.iconName}
              className="h-4 w-4 text-navy dark:text-champagne"
            />
          </div>
          <div>
            <p className="font-semibold text-foreground">{row.name}</p>
            <p className="text-xs text-foreground-muted">{row.categoryName}</p>
          </div>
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
      header: "Status",
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {row.featured ? <AdminStatusBadge status="featured" /> : null}
          <AdminStatusBadge status={row.visible ? "visible" : "hidden"} />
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
            onClick={() => handleToggleVisibility(row)}
            title={row.visible ? "Hide skill" : "Show skill"}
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
            aria-label={`Delete ${row.name}`}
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
        eyebrow="Capabilities"
        title="Skills Management"
        description="Manage technical skills, category references, icons, ordering, and visibility."
        actions={
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="md" onClick={loadSkills}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={categories.length === 0}
              onClick={openCreate}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Skill</span>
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
          placeholder="Search skills by name or description..."
        />
        <AdminFilters
          value={categoryFilter}
          onChange={(val) => {
            setCategoryFilter(val);
            setPage(1);
          }}
          options={[
            { label: "All Categories", value: "all" },
            ...categories.map((c) => ({ label: c.name, value: c.id })),
          ]}
        />
      </div>

      <AdminDataTable
        rows={skills}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Skill: ${editing.name}` : "Add New Skill"}
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="skill-name"
              label="Skill Name"
              error={errors.name?.message}
              {...register("name")}
            />
            <AdminSelect
              id="skill-category"
              label="Category"
              error={errors.categoryId?.message}
              {...register("categoryId")}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </AdminSelect>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminSelect
              id="skill-icon"
              label="Icon"
              error={errors.iconName?.message}
              {...register("iconName")}
            >
              {SKILL_ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </AdminSelect>

            <Input
              id="skill-proficiency"
              label="Proficiency (Optional)"
              error={errors.proficiencyLevel?.message}
              {...register("proficiencyLevel")}
            />

            <Input
              id="skill-order"
              type="number"
              label="Display Order"
              error={errors.displayOrder?.message}
              {...register("displayOrder", { valueAsNumber: true })}
            />
          </div>

          <Textarea
            id="skill-description"
            label="Description"
            rows={3}
            error={errors.description?.message}
            {...register("description")}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <AdminCheckbox
              id="skill-featured"
              label="Featured Skill"
              {...register("featured")}
            />
            <AdminCheckbox
              id="skill-visible"
              label="Visible on Portfolio"
              {...register("visible")}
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
              {editing ? "Update Skill" : "Create Skill"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        itemName={deleting?.name}
        description="This permanently deletes the skill record from MongoDB."
      />
    </div>
  );
}
