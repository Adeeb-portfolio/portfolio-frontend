"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminRoleNotice } from "@/components/admin/common/AdminRoleNotice";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useTheme } from "@/hooks/useTheme";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { THEME_PALETTE } from "@/config/theme";
import { ApiClientError } from "@/services/api-client";
import {
  getThemeSettings,
  updateThemeSettings,
} from "@/services/admin/content-service";

export default function AdminThemePage() {
  const { theme, setTheme, mounted } = useTheme();
  const [savedDefaultTheme, setSavedDefaultTheme] = useState<"light" | "dark">("light");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { notice, showNotice, clearNotice } = useApiNotice();

  useEffect(() => {
    let active = true;
    getThemeSettings()
      .then((data) => {
        if (!active) return;
        setSavedDefaultTheme(data.activeTheme);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveDefaultTheme = async (mode: "light" | "dark") => {
    setTheme(mode);
    setSaving(true);
    clearNotice();
    try {
      const updated = await updateThemeSettings({ activeTheme: mode });
      setSavedDefaultTheme(updated.activeTheme);
      showNotice(`Default theme updated to "${mode}" in MongoDB.`);
    } catch (err) {
      showNotice(
        err instanceof ApiClientError
          ? err.message
          : "Failed to persist default theme setting.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const activeTheme = mounted ? theme : "light";

  if (loading) return <AdminLoadingState label="Loading theme settings..." />;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Design System"
        title="Theme & Typography Settings"
        description="Configure default theme preference in MongoDB (SUPER_ADMIN) and preview Navy & Champagne tokens."
        badgeText={`DB Default: ${savedDefaultTheme}`}
      />

      <AdminRoleNotice resource="global theme defaults" />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <Card elevated className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="editorial-heading text-2xl font-semibold text-foreground">
              Active & Default Theme Mode
            </h2>
            <p className="text-xs text-foreground-secondary">
              Clicking either option previews immediately and updates the MongoDB ThemeSettings record.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant={activeTheme === "light" ? "primary" : "outline"}
              size="md"
              disabled={saving}
              onClick={() => handleSaveDefaultTheme("light")}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>Light Theme (Default)</span>
            </Button>
            <Button
              type="button"
              variant={activeTheme === "dark" ? "gold" : "outline"}
              size="md"
              disabled={saving}
              onClick={() => handleSaveDefaultTheme("dark")}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span>Dark Theme</span>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {(["light", "dark"] as const).map((mode) => {
          const palette = THEME_PALETTE[mode];
          const entries = Object.entries(palette);
          return (
            <Card key={mode} elevated className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h3 className="editorial-heading text-2xl font-semibold capitalize text-foreground">
                  {mode} Palette Tokens
                </h3>
                {activeTheme === mode ? (
                  <Badge variant="champagne">Previewing</Badge>
                ) : null}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {entries.map(([key, hex]) => (
                  <div
                    key={key}
                    className="flex items-center gap-3 rounded-sm border border-border bg-background p-2.5"
                  >
                    <span
                      className="h-7 w-7 shrink-0 rounded-sm border border-border"
                      style={{ backgroundColor: hex }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-foreground">
                        {key}
                      </p>
                      <p className="font-mono text-[11px] uppercase text-foreground-muted">
                        {hex}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
