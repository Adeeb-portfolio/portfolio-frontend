import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getPublicSeoGlobals } from "@/services/seo-service";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = SITE_CONFIG.siteUrl.replace(/\/$/, "");

  try {
    const globals = await getPublicSeoGlobals();
    const indexingEnabled = globals?.indexingEnabled ?? true;

    if (!indexingEnabled) {
      return {
        rules: [
          {
            userAgent: "*",
            disallow: "/",
          },
        ],
        sitemap: `${siteUrl}/sitemap.xml`,
      };
    }

    return {
      rules: [
        {
          userAgent: "*",
          allow: ["/", "/_next/static/", "/images/", "/opengraph-image"],
          disallow: ["/admin/", "/admin", "/api/"],
        },
      ],
      sitemap: `${siteUrl}/sitemap.xml`,
    };
  } catch {
    return {
      rules: [
        {
          userAgent: "*",
          allow: ["/", "/_next/static/", "/images/", "/opengraph-image"],
          disallow: ["/admin/", "/admin", "/api/"],
        },
      ],
      sitemap: `${siteUrl}/sitemap.xml`,
    };
  }
}
