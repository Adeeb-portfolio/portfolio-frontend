"use client";

import React, { useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, UploadCloud, X } from "lucide-react";
import { ApiClientError } from "@/services/api-client";
import {
  uploadResumePdf,
  uploadSingleImage,
  type UploadedFileMetadata,
} from "@/services/admin/upload-service";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

interface AdminFileUploadProps {
  label: string;
  mode?: "image" | "resume";
  replaceResume?: boolean;
  accept?: string;
  maxSizeMb?: number;
  helperText?: string;
  onUploaded?: (result: {
    file: UploadedFileMetadata;
    resumeId?: string;
  }) => void;
  onError?: (message: string) => void;
}

export function AdminFileUpload({
  label,
  mode = "image",
  replaceResume = false,
  accept,
  maxSizeMb,
  helperText,
  onUploaded,
  onError,
}: AdminFileUploadProps) {
  const inputId = useId();
  const abortRef = useRef<AbortController | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const effectiveLimitMb = maxSizeMb ?? (mode === "resume" ? 10 : 5);
  const effectiveAccept =
    accept ??
    (mode === "resume"
      ? ".pdf,application/pdf"
      : "image/jpeg,image/png,image/webp,image/avif");

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setErrorMessage(null);
    setStatusMessage(null);

    if (file.size === 0) {
      const msg = "Selected file is empty (0 bytes).";
      setErrorMessage(msg);
      onError?.(msg);
      return;
    }

    if (mode === "image" && !ALLOWED_IMAGE_MIMES.has(file.type)) {
      const msg = "Only JPEG, PNG, WebP, and AVIF images are supported.";
      setErrorMessage(msg);
      onError?.(msg);
      return;
    }

    if (mode === "resume" && file.type !== "application/pdf") {
      const msg = "Only PDF documents are supported for resume uploads.";
      setErrorMessage(msg);
      onError?.(msg);
      return;
    }

    if (file.size > effectiveLimitMb * 1024 * 1024) {
      const msg = `File exceeds the ${effectiveLimitMb} MB maximum size limit.`;
      setErrorMessage(msg);
      onError?.(msg);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setUploading(true);
    setProgress(0);

    try {
      if (mode === "resume") {
        const res = await uploadResumePdf(file, {
          method: replaceResume ? "PUT" : "POST",
          onProgress: setProgress,
          signal: controller.signal,
        });
        setStatusMessage(`Uploaded ${res.file.originalName}`);
        onUploaded?.({ file: res.file, resumeId: res.resume._id });
      } else {
        const uploaded = await uploadSingleImage(file, {
          onProgress: setProgress,
          signal: controller.signal,
        });
        setStatusMessage(`Uploaded ${uploaded.originalName}`);
        onUploaded?.({ file: uploaded });
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Upload failed. Please check backend storage configuration.";
      setErrorMessage(msg);
      onError?.(msg);
    } finally {
      setUploading(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="block font-mono text-xs uppercase tracking-wider text-foreground-secondary"
      >
        {label}
      </label>

      <label
        htmlFor={inputId}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-border bg-surface p-5 text-center transition-colors hover:border-champagne hover:bg-surface-elevated"
      >
        <UploadCloud className="h-5 w-5 text-gold" aria-hidden="true" />
        <span className="text-xs font-medium text-foreground">
          {uploading
            ? `Uploading... ${progress}%`
            : `Select ${mode === "resume" ? "PDF" : "Image"} to Upload`}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
          {helperText ??
            (mode === "resume"
              ? `PDF only · Max ${effectiveLimitMb} MB`
              : `JPEG, PNG, WebP, AVIF · Max ${effectiveLimitMb} MB`)}
        </span>
        <input
          id={inputId}
          type="file"
          accept={effectiveAccept}
          disabled={uploading}
          onChange={handleChange}
          className="sr-only"
        />
      </label>

      {uploading ? (
        <div className="space-y-1.5">
          <div className="h-1.5 w-full overflow-hidden rounded-sm bg-background-secondary">
            <div
              className="h-full bg-champagne transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-danger hover:underline cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              <span>Cancel Upload</span>
            </button>
          </div>
        </div>
      ) : null}

      {statusMessage ? (
        <p className="flex items-center gap-1.5 text-xs text-success">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </p>
      ) : null}

      {errorMessage ? (
        <p className="flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      ) : null}
    </div>
  );
}
