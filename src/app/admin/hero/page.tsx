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
import { getAdminHero, updateAdminHero } from "@/services/admin/content-service";
import { adminHeroSchema } from "@/validators/admin";
import type { AdminHeroRecord } from "@/types/admin";

export default function AdminHeroPage() {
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
  } = useForm<AdminHeroRecord>({
    resolver: zodResolver(adminHeroSchema),
  });

  const watchedHeroImage = useWatch({ control, name: "heroImageUrl" });

  const loadHero = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getAdminHero();
      reset(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError ? err.message : "Failed to load hero."
      );
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    let active = true;
    getAdminHero()
      .then((data) => {
        if (!active) return;
        reset(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError ? err.message : "Failed to load hero."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: AdminHeroRecord) => {
    clearNotice();
    try {
      const updated = await updateAdminHero(values);
      reset(updated);
      showNotice("Hero section saved to MongoDB.");
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save hero.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading hero settings..." />;
  if (loadError) {
    return <AdminErrorState message={loadError} onRetry={loadHero} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Homepage"
        title="Hero Section Management"
        description="Configure the homepage architectural hero headline, CTAs, portrait, and visibility."
        badgeText={isDirty ? "Unsaved Changes" : "Synced"}
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <AdminFormSection title="Editorial Copy">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="hero-greeting"
                  label="Greeting Text"
                  error={errors.greetingText?.message}
                  {...register("greetingText")}
                />
                <Input
                  id="hero-designation"
                  label="Professional Designation"
                  error={errors.designation?.message}
                  {...register("designation")}
                />
              </div>

              <Input
                id="hero-heading"
                label="Main Heading"
                error={errors.mainHeading?.message}
                {...register("mainHeading")}
              />

              <Textarea
                id="hero-description"
                label="Supporting Description"
                rows={4}
                error={errors.supportingDescription?.message}
                {...register("supportingDescription")}
              />
            </AdminFormSection>

            <AdminFormSection title="Calls to Action & Visibility">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="hero-primaryLabel"
                  label="Primary CTA Label"
                  error={errors.primaryCtaLabel?.message}
                  {...register("primaryCtaLabel")}
                />
                <Input
                  id="hero-primaryHref"
                  label="Primary CTA Route"
                  error={errors.primaryCtaHref?.message}
                  {...register("primaryCtaHref")}
                />
                <Input
                  id="hero-secondaryLabel"
                  label="Secondary CTA Label"
                  error={errors.secondaryCtaLabel?.message}
                  {...register("secondaryCtaLabel")}
                />
                <Input
                  id="hero-secondaryHref"
                  label="Secondary CTA Route"
                  error={errors.secondaryCtaHref?.message}
                  {...register("secondaryCtaHref")}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <AdminCheckbox
                  id="hero-showSocial"
                  label="Show Social Links"
                  description="Display social links below Hero CTAs."
                  {...register("showSocialLinks")}
                />
                <AdminCheckbox
                  id="hero-visible"
                  label="Section Visible"
                  description="Toggle whether the Hero section renders on /."
                  {...register("visible")}
                />
              </div>
            </AdminFormSection>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <AdminFormSection title="Hero Portrait">
              <AdminImagePreview
                src={watchedHeroImage}
                alt="Hero portrait preview"
                aspect="portrait"
              />
              <Input
                id="hero-imageUrl"
                label="Hero Image URL"
                error={errors.heroImageUrl?.message}
                {...register("heroImageUrl")}
              />
              <AdminFileUpload
                label="Upload Hero Image"
                mode="image"
                onUploaded={({ file }) => {
                  setValue("heroImageUrl", file.fileUrl, { shouldDirty: true });
                  showNotice(`Uploaded "${file.originalName}". Save Hero to apply.`);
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
            onClick={() => loadHero()}
          >
            Reset
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Saving..." : "Save Hero"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
