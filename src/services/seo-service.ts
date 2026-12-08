import type { Metadata } from "next";
import { PROVISIONAL_SEO } from "@/config/portfolio-defaults";
import { buildPublicMetadata } from "@/lib/seo";
import { fetchPublicEndpoint } from "@/services/public-api";

export interface PublicSeoGlobals {
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  siteUrl: string;
  keywords?: string[];
  openGraphImage?: { url?: string };
  twitterCardType?: "summary" | "summary_large_image";
  indexingEnabled: boolean;
}

export interface PublicPageSeo {
  pagePath: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  keywords?: string[];
  openGraphImage?: { url?: string };
  indexingEnabled: boolean;
}

export async function getPublicSeoGlobals(): Promise<PublicSeoGlobals | null> {
  const res = await fetchPublicEndpoint<PublicSeoGlobals>("/public/seo");
  return res.ok ? res.data : null;
}

export async function getPublicPageSeo(
  pagePath: string
): Promise<PublicPageSeo | null> {
  const res = await fetchPublicEndpoint<PublicPageSeo>(
    `/public/seo/by-path?pagePath=${encodeURIComponent(pagePath)}`
  );
  return res.ok ? res.data : null;
}

export async function resolvePublicPageMetadata(
  pagePath: string,
  fallback: { title: string; description: string; ogType?: "website" | "profile" }
): Promise<Metadata> {
  const [globals, pageOverride] = await Promise.all([
    getPublicSeoGlobals(),
    getPublicPageSeo(pagePath),
  ]);

  const title =
    pageOverride?.metaTitle ||
    (pagePath === "/" ? globals?.defaultMetaTitle : undefined) ||
    fallback.title ||
    PROVISIONAL_SEO.homeTitle;

  const description =
    pageOverride?.metaDescription ||
    (pagePath === "/" ? globals?.defaultMetaDescription : undefined) ||
    fallback.description ||
    PROVISIONAL_SEO.homeDescription;

  const image =
    pageOverride?.openGraphImage?.url ||
    globals?.openGraphImage?.url ||
    undefined;

  const mergedKeywords = Array.from(
    new Set([
      ...(pageOverride?.keywords || []),
      ...(globals?.keywords || []),
    ])
  ).filter(Boolean);

  const allowIndex =
    (globals?.indexingEnabled ?? true) &&
    (pageOverride?.indexingEnabled ?? true);

  return buildPublicMetadata({
    title,
    description,
    path: pagePath,
    image: image || undefined,
    keywords: mergedKeywords.length > 0 ? mergedKeywords : undefined,
    twitterCard: globals?.twitterCardType,
    ogType: fallback.ogType || (pagePath === "/about" ? "profile" : "website"),
    canonicalUrl: pageOverride?.canonicalUrl || undefined,
    index: allowIndex,
    follow: allowIndex,
  });
}
