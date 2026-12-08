"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, FileCheck2, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/common/AdminPageHeader";
import { AdminStatusAlert } from "@/components/admin/common/AdminStatusAlert";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { AdminErrorState } from "@/components/admin/common/AdminErrorState";
import { AdminConfirmDialog } from "@/components/admin/common/AdminConfirmDialog";
import { AdminFormSection } from "@/components/admin/forms/AdminFormSection";
import { AdminFileUpload } from "@/components/admin/forms/AdminFileUpload";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useApiNotice } from "@/hooks/admin/useApiNotice";
import { ApiClientError } from "@/services/api-client";
import {
  deleteResumeRecord,
  getResumeRecords,
  setActiveResumeRecord,
} from "@/services/admin/content-service";
import type { AdminResumeRecord } from "@/types/admin";

function formatFileSize(bytes: number) {
  if (!bytes) return "—";
  const kb = Math.max(1, Math.round(bytes / 1024));
  return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb} KB`;
}

export default function AdminResumePage() {
  const [resumes, setResumes] = useState<AdminResumeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AdminResumeRecord | null>(null);
  const { notice, showNotice, clearNotice } = useApiNotice();

  const loadResumes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getResumeRecords({ limit: 20 });
      setResumes(res.items);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : "Failed to load resumes."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getResumeRecords({ limit: 20 })
      .then((res) => {
        if (!active) return;
        setResumes(res.items);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Failed to load resumes."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeResume = resumes.find((r) => r.active) || null;

  const handleActivate = async (record: AdminResumeRecord) => {
    try {
      await setActiveResumeRecord(record.id);
      showNotice(`"${record.fileName}" is now the active public resume.`);
      await loadResumes();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to activate resume.",
        "error"
      );
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteResumeRecord(deleting.id);
      showNotice(`Deleted resume "${deleting.fileName}".`);
      await loadResumes();
    } catch (err) {
      showNotice(
        err instanceof ApiClientError ? err.message : "Failed to delete resume.",
        "error"
      );
    }
  };

  if (loading) return <AdminLoadingState label="Loading resume records..." />;
  if (error) return <AdminErrorState message={error} onRetry={loadResumes} />;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Documents"
        title="Resume Management"
        description="Upload, replace, activate, download, or delete PDF resumes."
        badgeText={activeResume ? "Active PDF Ready" : "No Active PDF"}
      />

      <AdminStatusAlert notice={notice} onDismiss={clearNotice} />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <AdminFormSection
            title="Active Resume"
            description="Served on public portfolio download links."
          >
            {activeResume ? (
              <div className="space-y-4">
                <div className="flex items-start gap-4 rounded-sm border border-border bg-background p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-champagne bg-surface">
                    <FileCheck2 className="h-5 w-5 text-gold" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="champagne">Active</Badge>
                      <span className="font-mono text-xs text-foreground-muted">
                        {formatFileSize(activeResume.fileSize)}
                      </span>
                    </div>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {activeResume.fileName}
                    </p>
                    <p className="font-mono text-xs text-foreground-muted">
                      Uploaded: {String(activeResume.uploadedAt).slice(0, 10)}
                    </p>
                  </div>
                </div>

                {activeResume.fileUrl ? (
                  <a
                    href={activeResume.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-4 py-2 text-xs font-mono uppercase tracking-wider text-foreground hover:border-champagne"
                  >
                    <Download className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    <span>Open / Download PDF</span>
                  </a>
                ) : null}
              </div>
            ) : (
              <p className="text-sm text-foreground-secondary">
                No active PDF resume is uploaded yet. Upload one on the right.
              </p>
            )}
          </AdminFormSection>

          <AdminFormSection
            title="Resume History"
            description="Switch active version or remove old files."
          >
            {resumes.length === 0 ? (
              <p className="text-sm text-foreground-secondary">
                No resume records stored yet.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {resumes.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.fileName}
                      </p>
                      <p className="font-mono text-[11px] text-foreground-muted">
                        {formatFileSize(item.fileSize)} ·{" "}
                        {String(item.uploadedAt).slice(0, 10)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.active ? (
                        <Badge variant="champagne">Active</Badge>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleActivate(item)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Set Active</span>
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleting(item)}
                        className="text-danger hover:bg-danger/10"
                        aria-label={`Delete ${item.fileName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminFormSection>
        </div>

        <div className="lg:col-span-5">
          <AdminFormSection
            title={activeResume ? "Replace Active Resume" : "Upload Resume PDF"}
            description="Uploads PDF to configured storage and activates it."
          >
            <AdminFileUpload
              label="Resume PDF File"
              mode="resume"
              replaceResume={Boolean(activeResume)}
              onUploaded={async ({ file }) => {
                showNotice(`Uploaded and activated "${file.originalName}".`);
                await loadResumes();
              }}
              onError={(msg) => showNotice(msg, "error")}
            />
          </AdminFormSection>
        </div>
      </div>

      <AdminConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        itemName={deleting?.fileName}
        description="This permanently removes the resume record and unreferenced PDF file."
      />
    </div>
  );
}
