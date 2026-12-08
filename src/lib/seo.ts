import type { Metadata } from "next";
import { PROVISIONAL_SEO } from "@/config/portfolio-defaults";
import { SITE_CONFIG } from "@/config/site";

interface BuildPageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  keywords?: string[];
  twitterCard?: "summary" | "summary_large_image";
  ogType?: "website" | "article" | "profile";
  canonicalUrl?: string;
  index?: boolean;
  follow?: boolean;
}

function getApiOrigin(): string {
  try {
    return new URL(SITE_CONFIG.apiUrl).origin;
  } catch {
    return SITE_CONFIG.siteUrl.replace(/\/$/, "");
  }
}

/**
 * Resolves a public, crawler-safe absolute Open Graph / Twitter image URL.
 * Rejects local filesystem paths and falls back to the generated PNG social card
 * when no raster public image is configured.
 */
export function resolveSocialImageUrl(rawUrl?: string): string {
  const siteBase = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  const defaultOgUrl = `${siteBase}/opengraph-image`;

  if (!rawUrl) {
    return defaultOgUrl;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return defaultOgUrl;
  }

  // Block accidental OS disk paths or non-HTTP schemes
  if (/^[a-zA-Z]:[\\/]|^file:|^\\\\/i.test(trimmed)) {
    return defaultOgUrl;
  }

  // Social crawlers commonly skip SVG Open Graph images; prefer PNG fallback
  if (trimmed.toLowerCase().endsWith(".svg")) {
    return defaultOgUrl;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("/uploads/")) {
    return `${getApiOrigin()}${trimmed}`;
  }

  if (trimmed.startsWith("/")) {
    return `${siteBase}${trimmed}`;
  }

  return defaultOgUrl;
}

export function buildPublicMetadata({
  title,
  description,
  path,
  image,
  keywords,
  twitterCard,
  ogType = "website",
  canonicalUrl: canonicalOverride,
  index = true,
  follow = true,
}: BuildPageMetadataInput): Metadata {
  const siteBase = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  const normalizedPath = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const defaultCanonical = `${siteBase}${normalizedPath}`;
  const canonicalUrl =
    canonicalOverride && /^https?:\/\//i.test(canonicalOverride)
      ? canonicalOverride
      : canonicalOverride && canonicalOverride.startsWith("/")
      ? `${siteBase}${canonicalOverride === "/" ? "" : canonicalOverride}`
      : defaultCanonical;

  const resolvedImage = resolveSocialImageUrl(image);
  const ogImages = [
    {
      url: resolvedImage,
      width: 1200,
      height: 630,
      alt: title,
    },
  ];

  const resolvedCard = twitterCard || "summary_large_image";

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: PROVISIONAL_SEO.siteName,
      type: ogType,
      locale: "en_IN",
      images: ogImages,
    },
    twitter: {
      card: resolvedCard,
      title,
      description,
      images: [resolvedImage],
    },
    robots: {
      index,
      follow,
      googleBot: {
        index,
        follow,
      },
    },
  };
}
