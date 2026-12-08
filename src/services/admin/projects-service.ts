import { apiFetch, apiFetchPaginated } from "@/services/api-client";
import { triggerPortfolioRevalidation } from "@/services/revalidate-client";
import type {
  AdminListParams,
  AdminListResult,
  AdminProjectRecord,
} from "@/types/admin";

interface BackendProject {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  coverImage?: { url?: string; alt?: string };
  gallery?: Array<{ url?: string; alt?: string }>;
  technologies: string[];
  category: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  featured: boolean;
  status: "draft" | "published";
  visible: boolean;
  displayOrder: number;
  startDate?: string | null;
  completionDate?: string | null;
}

function toDateInput(value?: string | null): string {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function mapProject(doc: BackendProject): AdminProjectRecord {
  return {
    id: doc._id,
    title: doc.title,
    slug: doc.slug,
    shortDescription: doc.shortDescription,
    fullDescription: doc.description,
    coverImageUrl: doc.coverImage?.url || "",
    galleryImages: (doc.gallery || []).map((g) => g.url || "").filter(Boolean),
    technologies: doc.technologies || [],
    category: doc.category,
    githubUrl: doc.githubUrl || "",
    liveDemoUrl: doc.liveDemoUrl || "",
    featured: doc.featured,
    status: doc.status,
    visible: doc.visible,
    displayOrder: doc.displayOrder,
    startDate: toDateInput(doc.startDate),
    completionDate: toDateInput(doc.completionDate),
  };
}

function toBackendProjectPayload(
  payload: Omit<AdminProjectRecord, "id">
) {
  return {
    title: payload.title,
    slug: payload.slug,
    shortDescription: payload.shortDescription,
    description: payload.fullDescription,
    coverImage: {
      url: payload.coverImageUrl,
      alt: payload.title,
    },
    gallery: payload.galleryImages.map((url, idx) => ({
      url,
      alt: `${payload.title} screenshot ${idx + 1}`,
    })),
    technologies: payload.technologies,
    category: payload.category,
    githubUrl: payload.githubUrl,
    liveDemoUrl: payload.liveDemoUrl,
    featured: payload.featured,
    status: payload.status,
    visible: payload.visible,
    displayOrder: payload.displayOrder,
    startDate: payload.startDate ? payload.startDate : null,
    completionDate: payload.completionDate ? payload.completionDate : null,
  };
}

export async function getProjects(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminProjectRecord>> {
  const res = await apiFetchPaginated<BackendProject>("/admin/projects", {
    params: { ...params },
  });
  return {
    items: res.data.map(mapProject),
    pagination: res.pagination,
  };
}

export async function createProject(
  payload: Omit<AdminProjectRecord, "id">
): Promise<AdminProjectRecord> {
  const res = await apiFetch<BackendProject>("/admin/projects", {
    method: "POST",
    body: JSON.stringify(toBackendProjectPayload(payload)),
  });
  await triggerPortfolioRevalidation();
  return mapProject(res.data);
}

export async function updateProject(
  id: string,
  payload: Omit<AdminProjectRecord, "id">
): Promise<AdminProjectRecord> {
  const res = await apiFetch<BackendProject>(`/admin/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(toBackendProjectPayload(payload)),
  });
  await triggerPortfolioRevalidation();
  return mapProject(res.data);
}

export async function setProjectPublishedState(
  id: string,
  status: "published" | "draft"
): Promise<AdminProjectRecord> {
  const endpoint =
    status === "published"
      ? `/admin/projects/${id}/publish`
      : `/admin/projects/${id}/draft`;
  const res = await apiFetch<BackendProject>(endpoint, { method: "PATCH" });
  await triggerPortfolioRevalidation();
  return mapProject(res.data);
}

export async function setProjectFeatured(
  id: string,
  featured: boolean
): Promise<AdminProjectRecord> {
  const res = await apiFetch<BackendProject>(`/admin/projects/${id}/featured`, {
    method: "PATCH",
    body: JSON.stringify({ featured }),
  });
  await triggerPortfolioRevalidation();
  return mapProject(res.data);
}

export async function setProjectVisibility(
  id: string,
  visible: boolean
): Promise<AdminProjectRecord> {
  const res = await apiFetch<BackendProject>(
    `/admin/projects/${id}/visibility`,
    {
      method: "PATCH",
      body: JSON.stringify({ visible }),
    }
  );
  await triggerPortfolioRevalidation();
  return mapProject(res.data);
}

export async function deleteProject(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/projects/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}
