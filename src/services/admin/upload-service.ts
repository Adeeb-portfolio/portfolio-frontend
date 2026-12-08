import { apiFetch, uploadWithProgress } from "@/services/api-client";
import { triggerPortfolioRevalidation } from "@/services/revalidate-client";

export interface UploadedFileMetadata {
  id: string;
  fileUrl: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  category: "image" | "resume";
  storageDriver: "local" | "external";
  createdAt: string;
}

export async function uploadSingleImage(
  file: File,
  options: { onProgress?: (percent: number) => void; signal?: AbortSignal } = {}
): Promise<UploadedFileMetadata> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await uploadWithProgress<UploadedFileMetadata>(
    "/admin/uploads/image",
    formData,
    {
      method: "POST",
      onProgress: options.onProgress,
      signal: options.signal,
    }
  );
  return res.data;
}

export async function uploadMultipleImages(
  files: File[],
  options: { onProgress?: (percent: number) => void; signal?: AbortSignal } = {}
): Promise<UploadedFileMetadata[]> {
  const formData = new FormData();
  files.forEach((f) => formData.append("files", f));
  const res = await uploadWithProgress<UploadedFileMetadata[]>(
    "/admin/uploads/images",
    formData,
    {
      method: "POST",
      onProgress: options.onProgress,
      signal: options.signal,
    }
  );
  return res.data;
}

export async function uploadResumePdf(
  file: File,
  options: {
    method?: "POST" | "PUT";
    onProgress?: (percent: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<{
  file: UploadedFileMetadata;
  resume: {
    _id: string;
    fileName: string;
    fileUrl: string;
    fileType: string;
    fileSize: number;
    uploadedAt: string;
    active: boolean;
  };
}> {
  const formData = new FormData();
  formData.append("file", file);
  const endpoint =
    options.method === "PUT" ? "/admin/resume/replace" : "/admin/uploads/resume";
  const res = await uploadWithProgress<{
    file: UploadedFileMetadata;
    resume: {
      _id: string;
      fileName: string;
      fileUrl: string;
      fileType: string;
      fileSize: number;
      uploadedAt: string;
      active: boolean;
    };
  }>(endpoint, formData, {
    method: options.method ?? "POST",
    onProgress: options.onProgress,
    signal: options.signal,
  });
  await triggerPortfolioRevalidation();
  return res.data;
}

export async function deleteUploadedFile(fileId: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/uploads/${fileId}`, {
    method: "DELETE",
  });
}
