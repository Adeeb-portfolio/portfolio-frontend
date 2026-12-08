"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Save, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminRoleNotice } from "@/components/admin/common/AdminRoleNotice";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";
import { AdminStatusBadge } from "@/components/admin/common/AdminStatusBadge";
import { AdminModal } from "@/components/admin/common/AdminModal";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminFormSection } from "@/components/admin/forms/AdminFormSection";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminSelect } from "@/components/admin/forms/AdminSelect";
import { AdminImagePreview } from "@/components/admin/forms/AdminImagePreview";
import { AdminFileUpload } from "@/components/admin/forms/AdminFileUpload";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/AdminDataTable";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  createPageSeoOverride,
  deletePageSeoOverride,
  getSeoSettings,
  updatePageSeoOverride,
  updateSeoSettings,
} from "@/services/admin/content-service";
import { adminPageSeoSchema, adminSeoSettingsSchema } from "@/validators/admin";
import type { AdminPageSeoRecord, AdminSeoSettingsRecord } from "@/types/admin";
import type { z } from "zod";

type GlobalSeoValues = z.infer<typeof adminSeoSettingsSchema>;
type PageSeoValues = z.infer<typeof adminPageSeoSchema>;

export default function AdminSeoPage() {
  const [seoData, setSeoData] = useState<AdminSeoSettingsRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<AdminPageSeoRecord | null>(null);
  const [newPagePath, setNewPagePath] = useState("/");
  const [deletingPage, setDeletingPage] = useState<AdminPageSeoRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const globalForm = useForm<GlobalSeoValues>({
    resolver: zodResolver(adminSeoSettingsSchema),
  });

  const pageForm = useForm<PageSeoValues>({
    resolver: zodResolver(adminPageSeoSchema),
  });

  const watchedOgImage = useWatch({
    control: globalForm.control,
    name: "ogImageUrl",
  });

  const syncState = useCallback(
    (data: AdminSeoSettingsRecord) => {
      setSeoData(data);
      globalForm.reset({
        defaultMetaTitle: data.defaultMetaTitle,
        defaultMetaDescription: data.defaultMetaDescription,
        siteUrl: data.siteUrl,
        defaultKeywords: data.defaultKeywords,
        ogImageUrl: data.ogImageUrl,
        twitterCardType: data.twitterCardType,
        allowIndexing: data.allowIndexing,
        allowFollow: data.allowFollow,
      });
    },
    [globalForm]
  );

  const loadSeo = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getSeoSettings();
      syncState(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError ? err.message : "Failed to load SEO settings."
      );
    } finally {
      setLoading(false);
    }
  }, [syncState]);

  useEffect(() => {
    let active = true;
    getSeoSettings()
      .then((data) => {
        if (!active) return;
        syncState(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError ? err.message : "Failed to load SEO settings."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [syncState]);

  const onSaveGlobal = async (values: GlobalSeoValues) => {
    clearNotice();
    try {
      const updated = await updateSeoSettings(values);
      syncState(updated);
      showNotice("Global SEO defaults saved to MongoDB.");
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save SEO settings.",
        "error"
      );
    }
  };

  const openCreatePage = () => {
    setEditingPage(null);
    setNewPagePath("/skills");
    pageForm.reset({
      seoTitle: "",
      metaDescription: "",
      focusKeyword: "",
      canonicalUrl: seoData?.siteUrl || "http://localhost:3000",
      robotsIndex: true,
      robotsFollow: true,
    });
    setModalOpen(true);
  };

  const openPageEditor = (record: AdminPageSeoRecord) => {
    setEditingPage(record);
    pageForm.reset({
      seoTitle: record.seoTitle,
      metaDescription: record.metaDescription,
      focusKeyword: record.focusKeyword,
      canonicalUrl: record.canonicalUrl,
      robotsIndex: record.robotsIndex,
      robotsFollow: record.robotsFollow,
    });
    setModalOpen(true);
  };

  const onSavePageSeo = async (values: PageSeoValues) => {
    clearNotice();
    try {
      if (editingPage) {
        await updatePageSeoOverride(editingPage.id, values);
        showNotice(`Updated page SEO for ${editingPage.routePath}.`);
      } else {
        await createPageSeoOverride({
          pagePath: newPagePath,
          metaTitle: values.seoTitle,
          metaDescription: values.metaDescription,
          canonicalUrl: values.canonicalUrl,
          focusKeyword: values.focusKeyword,
          indexingEnabled: values.robotsIndex,
        });
        showNotice(`Created page SEO entry for ${newPagePath}.`);
      }
      setModalOpen(false);
      await loadSeo();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save page SEO.",
        "error"
      );
    }
  };

  const handleDeletePage = async () => {
    if (!deletingPage) return;
    try {
      await deletePageSeoOverride(deletingPage.id);
      showNotice(`Deleted page SEO for ${deletingPage.routePath}.`);
      await loadSeo();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete page SEO.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading SEO settings..." />;
  if (loadError || !seoData) {
    return (
      <AdminErrorState
        message={loadError || "SEO data unavailable."}
        onRetry={loadSeo}
      />
    );
  }

  const pageColumns: AdminColumn<AdminPageSeoRecord>[] = [
    {
      key: "pageKey",
      header: "Page",
      render: (row) => (
        <div>
          <p className="font-semibold text-foreground">{row.pageKey}</p>
          <p className="font-mono text-[11px] text-foreground-muted">
            {row.routePath}
          </p>
        </div>
      ),
    },
    {
      key: "seoTitle",
      header: "SEO Title",
      render: (row) => (
        <span className="text-xs text-foreground-secondary">{row.seoTitle}</span>
      ),
    },
    {
      key: "robots",
      header: "Indexing",
      render: (row) => (
        <AdminStatusBadge
          status={row.robotsIndex ? "published" : "hidden"}
          label={row.robotsIndex ? "index" : "noindex"}
        />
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
            onClick={() => openPageEditor(row)}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setDeletingPage(row)}
            className="text-danger hover:bg-danger/10"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        eyebrow="Search & Discovery"
        title="SEO Management"
        description="Configure global SEO defaults (SUPER_ADMIN) and per-page metadata overrides."
        badgeText="SUPER_ADMIN Write"
      />

      <AdminRoleNotice resource="global SEO settings" />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <form
        onSubmit={globalForm.handleSubmit(onSaveGlobal)}
        noValidate
        className="space-y-6"
      >
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <AdminFormSection title="Global SEO Defaults">
              <Input
                id="seo-title"
                label="Default Meta Title"
                error={globalForm.formState.errors.defaultMetaTitle?.message}
                {...globalForm.register("defaultMetaTitle")}
              />
              <Textarea
                id="seo-desc"
                label="Default Meta Description"
                rows={3}
                error={globalForm.formState.errors.defaultMetaDescription?.message}
                {...globalForm.register("defaultMetaDescription")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="seo-siteUrl"
                  label="Site URL"
                  error={globalForm.formState.errors.siteUrl?.message}
                  {...globalForm.register("siteUrl")}
                />
                <AdminSelect
                  id="seo-twitterCard"
                  label="Twitter Card Type"
                  error={globalForm.formState.errors.twitterCardType?.message}
                  {...globalForm.register("twitterCardType")}
                >
                  <option value="summary_large_image">summary_large_image</option>
                  <option value="summary">summary</option>
                </AdminSelect>
              </div>
              <Input
                id="seo-keywords"
                label="Default Keywords (comma-separated)"
                error={globalForm.formState.errors.defaultKeywords?.message}
                {...globalForm.register("defaultKeywords")}
              />
              <AdminCheckbox
                id="seo-allowIndex"
                label="Allow Search Indexing"
                description="Global robots index directive."
                {...globalForm.register("allowIndexing")}
              />
            </AdminFormSection>
          </div>

          <div className="lg:col-span-4">
            <AdminFormSection title="Open Graph Image">
              <AdminImagePreview
                src={watchedOgImage}
                alt="Open Graph default image preview"
              />
              <Input
                id="seo-ogImage"
                label="Open Graph Image URL"
                error={globalForm.formState.errors.ogImageUrl?.message}
                {...globalForm.register("ogImageUrl")}
              />
              <AdminFileUpload
                label="Upload Open Graph Image"
                mode="image"
                onUploaded={({ file }) => {
                  globalForm.setValue("ogImageUrl", file.fileUrl, { shouldDirty: true });
                  showNotice(`Uploaded "${file.originalName}". Save Global SEO to apply.`);
                }}
                onError={(msg) => showNotice(msg, "error")}
              />
            </AdminFormSection>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={globalForm.formState.isSubmitting}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>
              {globalForm.formState.isSubmitting ? "Saving..." : "Save Global SEO"}
            </span>
          </Button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="editorial-heading text-2xl font-semibold text-foreground">
            Page-Level SEO Overrides
          </h2>
          <Button type="button" variant="primary" size="sm" onClick={openCreatePage}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Page SEO</span>
          </Button>
        </div>

        <AdminDataTable
          rows={seoData.pageOverrides}
          columns={pageColumns}
          getRowId={(row) => row.id}
        />
      </section>

      <AdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingPage
            ? `Edit SEO: ${editingPage.routePath}`
            : "Add Page SEO Override"
        }
      >
        <form
          onSubmit={pageForm.handleSubmit(onSavePageSeo)}
          noValidate
          className="space-y-4"
        >
          {!editingPage ? (
            <Input
              id="page-seo-path"
              label="Page Route Path (must start with /)"
              value={newPagePath}
              onChange={(e) => setNewPagePath(e.target.value)}
            />
          ) : null}

          <Input
            id="page-seo-title"
            label="SEO Title"
            error={pageForm.formState.errors.seoTitle?.message}
            {...pageForm.register("seoTitle")}
          />
          <Textarea
            id="page-seo-desc"
            label="Meta Description"
            rows={3}
            error={pageForm.formState.errors.metaDescription?.message}
            {...pageForm.register("metaDescription")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="page-seo-keyword"
              label="Keywords (comma-separated)"
              error={pageForm.formState.errors.focusKeyword?.message}
              {...pageForm.register("focusKeyword")}
            />
            <Input
              id="page-seo-canonical"
              label="Canonical URL"
              error={pageForm.formState.errors.canonicalUrl?.message}
              {...pageForm.register("canonicalUrl")}
            />
          </div>
          <AdminCheckbox
            id="page-seo-index"
            label="Allow Search Indexing"
            {...pageForm.register("robotsIndex")}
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
            <Button type="submit" variant="primary" size="sm">
              {editingPage ? "Update Page SEO" : "Create Page SEO"}
            </Button>
          </div>
        </form>
      </AdminModal>

      <AdminConfirmDialog
        open={Boolean(deletingPage)}
        onClose={() => setDeletingPage(null)}
        onConfirm={handleDeletePage}
        itemName={deletingPage?.routePath}
        description="This permanently deletes the page-level SEO override from MongoDB."
      />
    </div>
  );
}
