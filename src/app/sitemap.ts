import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getPublishedProjects } from "@/services/project-service";
import { getPublicPageSeo, getPublicSeoGlobals } from "@/services/seo-service";

const STATIC_PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.85 },
  { path: "/skills", changeFrequency: "monthly", priority: 0.8 },
  { path: "/projects", changeFrequency: "weekly", priority: 0.9 },
  { path: "/experience", changeFrequency: "monthly", priority: 0.8 },
  { path: "/education", changeFrequency: "monthly", priority: 0.75 },
  { path: "/certifications", changeFrequency: "monthly", priority: 0.75 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = SITE_CONFIG.siteUrl.replace(/\/$/, "");

  try {
    const [globals, projectsRes, ...pageSeoOverrides] = await Promise.all([
      getPublicSeoGlobals(),
      getPublishedProjects(),
      ...STATIC_PUBLIC_ROUTES.map((route) => getPublicPageSeo(route.path)),
    ]);

    if (globals && globals.indexingEnabled === false) {
      return [];
    }

    const staticEntries: MetadataRoute.Sitemap = [];
    STATIC_PUBLIC_ROUTES.forEach((route, idx) => {
      const override = pageSeoOverrides[idx];
      if (override && override.indexingEnabled === false) {
        return;
      }
      const canonical =
        override?.canonicalUrl && /^https?:\/\//i.test(override.canonicalUrl)
          ? override.canonicalUrl.replace(/\/$/, "")
          : `${siteUrl}${route.path === "/" ? "" : route.path}`;

      staticEntries.push({
        url: canonical,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      });
    });

    const projectEntries: MetadataRoute.Sitemap = (
      projectsRes.ok ? projectsRes.items : []
    )
      .filter(
        (project) =>
          project.status === "published" &&
          Boolean(project.slug) &&
          project.slug !== "__placeholder__"
      )
      .map((project) => {
        const rawDate = project.updatedAt || project.createdAt;
        const parsedDate = rawDate ? new Date(rawDate) : null;
        return {
          url: `${siteUrl}/projects/${encodeURIComponent(project.slug)}`,
          ...(parsedDate && !Number.isNaN(parsedDate.getTime())
            ? { lastModified: parsedDate }
            : {}),
          changeFrequency: "monthly" as const,
          priority: project.featured ? 0.85 : 0.75,
        };
      });

    return [...staticEntries, ...projectEntries];
  } catch {
    return STATIC_PUBLIC_ROUTES.map((route) => ({
      url: `${siteUrl}${route.path === "/" ? "" : route.path}`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    }));
  }
}
