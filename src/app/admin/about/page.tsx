"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";
import { AdminFormSection } from "@/components/admin/forms/AdminFormSection";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminImagePreview } from "@/components/admin/forms/AdminImagePreview";
import { AdminFileUpload } from "@/components/admin/forms/AdminFileUpload";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  getAdminAbout,
  updateAdminAbout,
} from "@/services/admin/content-service";
import { adminAboutSchema } from "@/validators/admin";
import type { AdminAboutRecord } from "@/types/admin";

export default function AdminAboutPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminAboutRecord>({
    resolver: zodResolver(adminAboutSchema),
  });

  const watchedImage = useWatch({ control, name: "profileImageUrl" });

  const loadAbout = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getAdminAbout();
      reset(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError ? err.message : "Failed to load about."
      );
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    let active = true;
    getAdminAbout()
      .then((data) => {
        if (!active) return;
        reset(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError ? err.message : "Failed to load about."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: AdminAboutRecord) => {
    clearNotice();
    try {
      const updated = await updateAdminAbout(values);
      reset(updated);
      showNotice("About section saved to MongoDB.");
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save about.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading about module..." />;
  if (loadError) {
    return <AdminErrorState message={loadError} onRetry={loadAbout} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Editorial"
        title="About Section Management"
        description="Manage biography paragraphs, career objective, engineering interests, and visibility."
        badgeText={isDirty ? "Unsaved Changes" : "Synced"}
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <AdminFormSection title="Biography & Narrative">
              <Textarea
                id="about-bio"
                label="Professional Biography (separate paragraphs with blank line)"
                rows={6}
                error={errors.biography?.message}
                {...register("biography")}
              />
              <Textarea
                id="about-objective"
                label="Career Objective"
                rows={3}
                error={errors.careerObjective?.message}
                {...register("careerObjective")}
              />
              <Textarea
                id="about-personalIntro"
                label="Development Philosophy / Introduction"
                rows={3}
                error={errors.personalIntroduction?.message}
                {...register("personalIntroduction")}
              />
              <Input
                id="about-interests"
                label="Professional Interests (comma-separated)"
                error={errors.professionalInterests?.message}
                {...register("professionalInterests")}
              />
              <AdminCheckbox
                id="about-visible"
                label="About Section Visible"
                description="Control public visibility of the About section."
                {...register("visible")}
              />
            </AdminFormSection>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <AdminFormSection title="About Portrait">
              <AdminImagePreview
                src={watchedImage}
                alt="About section portrait preview"
                aspect="portrait"
              />
              <Input
                id="about-imageUrl"
                label="Image Path or URL"
                error={errors.profileImageUrl?.message}
                {...register("profileImageUrl")}
              />
              <AdminFileUpload
                label="Upload Portrait Image"
                mode="image"
                onUploaded={({ file }) => {
                  setValue("profileImageUrl", file.fileUrl, { shouldDirty: true });
                  showNotice(`Uploaded "${file.originalName}". Save About to apply.`);
                }}
                onError={(msg) => showNotice(msg, "error")}
              />
            </AdminFormSection>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={!isDirty || isSubmitting}
            onClick={() => loadAbout()}
          >
            Reset
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Saving..." : "Save About"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
