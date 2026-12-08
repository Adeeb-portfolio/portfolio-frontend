import { fetchPublicEndpoint } from "@/services/public-api";
import type { ProjectItem } from "@/types/portfolio";

interface BackendPublicProject {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  coverImage?: { url?: string; alt?: string; isPlaceholder?: boolean };
  gallery?: Array<{ url?: string; alt?: string; isPlaceholder?: boolean }>;
  technologies: string[];
  category: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  featured: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

function mapPublicProject(doc: BackendPublicProject): ProjectItem {
  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    shortDescription: doc.shortDescription,
    detailedDescription: doc.description,
    category: doc.category,
    technologies: doc.technologies || [],
    features: [],
    coverImage: {
      url: doc.coverImage?.url || "/images/projects/softgrid-erp.svg",
      alt: doc.coverImage?.alt || doc.title,
      isPlaceholder: !doc.coverImage?.url,
    },
    screenshots: (doc.gallery || [])
      .filter((g) => Boolean(g.url))
      .map((g, idx) => ({
        url: g.url as string,
        alt: g.alt || `${doc.title} screenshot ${idx + 1}`,
      })),
    githubUrl: doc.githubUrl || undefined,
    liveDemoUrl: doc.liveDemoUrl || undefined,
    featured: doc.featured,
    underDevelopment: /under development/i.test(
      `${doc.shortDescription || ""} ${doc.description || ""}`
    ),
    status: "published",
    isSampleData: false,
    displayOrder: doc.displayOrder ?? 1,
    createdAt: doc.createdAt ? String(doc.createdAt).slice(0, 10) : "",
    updatedAt: doc.updatedAt || doc.createdAt || undefined,
  };
}

export async function getPublishedProjects(): Promise<{
  ok: boolean;
  items: ProjectItem[];
}> {
  const res = await fetchPublicEndpoint<BackendPublicProject[]>(
    "/public/projects?limit=50"
  );
  return {
    ok: res.ok,
    items: (res.data || []).map(mapPublicProject),
  };
}

export async function getFeaturedProjects(limit = 4): Promise<{
  ok: boolean;
  items: ProjectItem[];
}> {
  const res = await fetchPublicEndpoint<BackendPublicProject[]>(
    "/public/projects/featured"
  );
  return {
    ok: res.ok,
    items: (res.data || []).slice(0, limit).map(mapPublicProject),
  };
}

export async function getProjectCategories(): Promise<string[]> {
  const { items } = await getPublishedProjects();
  return Array.from(new Set(items.map((project) => project.category)));
}

export async function getProjectBySlug(
  slug: string
): Promise<{ ok: boolean; project: ProjectItem | null }> {
  const res = await fetchPublicEndpoint<BackendPublicProject>(
    `/public/projects/${encodeURIComponent(slug)}`
  );
  if (!res.ok || !res.data) {
    return { ok: res.status !== 503, project: null };
  }
  return {
    ok: true,
    project: mapPublicProject(res.data),
  };
}

export async function getRelatedProjects(
  currentSlug: string,
  category: string,
  limit = 2
): Promise<ProjectItem[]> {
  const { items } = await getPublishedProjects();
  const sameCategory = items.filter(
    (project) => project.slug !== currentSlug && project.category === category
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const fallback = items.filter(
    (project) =>
      project.slug !== currentSlug &&
      !sameCategory.some((item) => item.slug === project.slug)
  );
  return [...sameCategory, ...fallback].slice(0, limit);
}

export async function getAllPublishedProjectSlugs(): Promise<string[]> {
  const { items } = await getPublishedProjects();
  return items.map((project) => project.slug);
}
