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
import { AdminImagePreview } from "@/components/admin/forms/AdminImagePreview";
import { AdminFileUpload } from "@/components/admin/forms/AdminFileUpload";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  getAdminProfile,
  updateAdminProfile,
} from "@/services/admin/content-service";
import { adminProfileSchema } from "@/validators/admin";
import type { AdminProfileRecord } from "@/types/admin";

export default function AdminProfilePage() {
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
  } = useForm<AdminProfileRecord>({
    resolver: zodResolver(adminProfileSchema),
  });

  const watchedImageUrl = useWatch({ control, name: "profileImageUrl" });

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getAdminProfile();
      reset(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError ? err.message : "Failed to load profile."
      );
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    let active = true;
    getAdminProfile()
      .then((data) => {
        if (!active) return;
        reset(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError ? err.message : "Failed to load profile."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: AdminProfileRecord) => {
    clearNotice();
    try {
      const updated = await updateAdminProfile(values);
      reset(updated);
      showNotice("Profile saved to MongoDB and public cache revalidated.");
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save profile.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading profile..." />;
  if (loadError) {
    return <AdminErrorState message={loadError} onRetry={loadProfile} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Identity"
        title="Profile Management"
        description="Manage personal branding, contact coordinates, social links, and portrait image."
        badgeText={isDirty ? "Unsaved Changes" : "Synced"}
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <AdminFormSection
              title="Core Identity"
              description="Verified portfolio identity details."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="profile-fullName"
                  label="Full Name"
                  error={errors.fullName?.message}
                  {...register("fullName")}
                />
                <Input
                  id="profile-designation"
                  label="Professional Designation"
                  error={errors.designation?.message}
                  {...register("designation")}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="profile-email"
                  type="email"
                  label="Email"
                  error={errors.email?.message}
                  {...register("email")}
                />
                <Input
                  id="profile-phone"
                  label="Phone (Optional)"
                  placeholder="+91 ..."
                  error={errors.phone?.message}
                  {...register("phone")}
                />
              </div>

              <Input
                id="profile-location"
                label="Location"
                error={errors.location?.message}
                {...register("location")}
              />

              <Textarea
                id="profile-shortIntroduction"
                label="Short Introduction"
                rows={4}
                error={errors.shortIntroduction?.message}
                {...register("shortIntroduction")}
              />
            </AdminFormSection>

            <AdminFormSection
              title="External Profiles"
              description="Links used across Hero, About, and Footer."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="profile-linkedinUrl"
                  label="LinkedIn URL"
                  error={errors.linkedinUrl?.message}
                  {...register("linkedinUrl")}
                />
                <Input
                  id="profile-githubUrl"
                  label="GitHub URL"
                  error={errors.githubUrl?.message}
                  {...register("githubUrl")}
                />
              </div>
              <Input
                id="profile-resumeReference"
                label="Active Resume ID"
                disabled
                {...register("resumeReference")}
              />
            </AdminFormSection>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <AdminFormSection
              title="Profile Photograph"
              description="Upload portrait image to backend storage or specify URL."
            >
              <AdminImagePreview
                src={watchedImageUrl}
                alt="Profile portrait preview"
                aspect="portrait"
              />
              <Input
                id="profile-imageUrl"
                label="Image Path or URL"
                error={errors.profileImageUrl?.message}
                {...register("profileImageUrl")}
              />
              <AdminFileUpload
                label="Upload Portrait Image"
                mode="image"
                onUploaded={({ file }) => {
                  setValue("profileImageUrl", file.fileUrl, { shouldDirty: true });
                  showNotice(`Image "${file.originalName}" uploaded. Save profile to bind URL.`);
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
            onClick={() => loadProfile()}
          >
            Reset
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Saving..." : "Save Profile"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
