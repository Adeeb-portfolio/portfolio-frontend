"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";
import { AdminFormSection } from "@/components/admin/forms/AdminFormSection";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  getAdminFooter,
  updateAdminFooter,
} from "@/services/admin/content-service";
import { adminFooterSchema } from "@/validators/admin";
import type { AdminFooterRecord } from "@/types/admin";

export default function AdminFooterPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminFooterRecord>({
    resolver: zodResolver(adminFooterSchema),
  });

  const loadFooter = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getAdminFooter();
      reset(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError ? err.message : "Failed to load footer."
      );
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    let active = true;
    getAdminFooter()
      .then((data) => {
        if (!active) return;
        reset(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError ? err.message : "Failed to load footer."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: AdminFooterRecord) => {
    clearNotice();
    try {
      const updated = await updateAdminFooter(values);
      reset(updated);
      showNotice("Footer settings saved to MongoDB.");
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save footer.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading footer settings..." />;
  if (loadError) {
    return <AdminErrorState message={loadError} onRetry={loadFooter} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Settings"
        title="Footer Management"
        description="Configure footer tagline, copyright text, contact details, and visibility."
        badgeText={isDirty ? "Unsaved Changes" : "Synced"}
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <AdminFormSection title="Footer Content & Links">
          <Textarea
            id="footer-description"
            label="Footer Description"
            rows={3}
            error={errors.description?.message}
            {...register("description")}
          />

          <Input
            id="footer-copyright"
            label="Copyright Text"
            error={errors.copyrightText?.message}
            {...register("copyrightText")}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="footer-quickLinks"
              label="Quick Links Summary"
              disabled
              {...register("quickLinksSummary")}
            />
            <Input
              id="footer-socialLinks"
              label="Social Links"
              disabled
              {...register("socialLinksSummary")}
            />
          </div>

          <Input
            id="footer-contactInfo"
            label="Contact Info (Location · Email)"
            error={errors.contactInfoSummary?.message}
            {...register("contactInfoSummary")}
          />

          <AdminCheckbox
            id="footer-visible"
            label="Footer Visible"
            description="Control whether the global footer renders on public pages."
            {...register("visible")}
          />
        </AdminFormSection>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={!isDirty || isSubmitting}
            onClick={() => loadFooter()}
          >
            Reset
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Saving..." : "Save Footer"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
