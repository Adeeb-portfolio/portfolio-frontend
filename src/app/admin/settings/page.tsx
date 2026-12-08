"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminRoleNotice } from "@/components/admin/common/AdminRoleNotice";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";
import { AdminFormSection } from "@/components/admin/forms/AdminFormSection";
import { AdminCheckbox } from "@/components/admin/forms/AdminCheckbox";
import { AdminSelect } from "@/components/admin/forms/AdminSelect";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  getWebsiteSettings,
  updateWebsiteSettings,
} from "@/services/admin/content-service";
import { adminWebsiteSettingsSchema } from "@/validators/admin";
import type { AdminWebsiteSettingsRecord } from "@/types/admin";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminWebsiteSettingsRecord>({
    resolver: zodResolver(adminWebsiteSettingsSchema),
  });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getWebsiteSettings();
      reset(data);
    } catch (err) {
      setLoadError(
        err instanceof ApiClientError ? err.message : "Failed to load settings."
      );
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    let active = true;
    getWebsiteSettings()
      .then((data) => {
        if (!active) return;
        reset(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err instanceof ApiClientError ? err.message : "Failed to load settings."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: AdminWebsiteSettingsRecord) => {
    clearNotice();
    try {
      const updated = await updateWebsiteSettings(values);
      reset(updated);
      showNotice("Website settings saved to MongoDB.");
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to save settings.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading website settings..." />;
  if (loadError) {
    return <AdminErrorState message={loadError} onRetry={loadSettings} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Global Configuration"
        title="Website Settings"
        description="Manage global website title, primary URL, contact details, timezone, and maintenance mode (SUPER_ADMIN)."
        badgeText={isDirty ? "Unsaved Changes" : "Synced"}
      />

      <AdminRoleNotice resource="global website settings" />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <AdminFormSection title="Site & Regional Configuration">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="settings-name"
              label="Website Name"
              error={errors.websiteName?.message}
              {...register("websiteName")}
            />
            <Input
              id="settings-url"
              label="Website URL"
              error={errors.websiteUrl?.message}
              {...register("websiteUrl")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="settings-email"
              type="email"
              label="Contact Email"
              error={errors.contactEmail?.message}
              {...register("contactEmail")}
            />
            <Input
              id="settings-phone"
              label="Contact Phone (Optional)"
              error={errors.contactPhone?.message}
              {...register("contactPhone")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="settings-location"
              label="Default Location"
              error={errors.defaultLocation?.message}
              {...register("defaultLocation")}
            />
            <AdminSelect
              id="settings-lang"
              label="Default Language"
              error={errors.defaultLanguage?.message}
              {...register("defaultLanguage")}
            >
              <option value="en">English (en)</option>
              <option value="en-IN">English India (en-IN)</option>
            </AdminSelect>
            <AdminSelect
              id="settings-timezone"
              label="Timezone"
              error={errors.timezone?.message}
              {...register("timezone")}
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
            </AdminSelect>
          </div>

          <AdminCheckbox
            id="settings-maintenance"
            label="Maintenance Mode"
            description="When enabled, informs visitors via public settings."
            {...register("maintenanceMode")}
          />
        </AdminFormSection>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={!isDirty || isSubmitting}
            onClick={() => loadSettings()}
          >
            Reset
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Saving..." : "Save Settings"}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
