import { apiFetch, apiFetchPaginated } from "@/services/api-client";
import { triggerPortfolioRevalidation } from "@/services/revalidate-client";
import type {
  AdminAboutRecord,
  AdminFooterRecord,
  AdminHeroRecord,
  AdminListParams,
  AdminListResult,
  AdminNavigationRecord,
  AdminPageSeoRecord,
  AdminProfileRecord,
  AdminResumeRecord,
  AdminSeoSettingsRecord,
  AdminThemeSettingsRecord,
  AdminWebsiteSettingsRecord,
} from "@/types/admin";

interface BackendImageAsset {
  url?: string;
  alt?: string;
  isPlaceholder?: boolean;
}

interface BackendProfile {
  fullName: string;
  designation: string;
  email: string;
  phone?: string;
  location: string;
  introduction: string;
  profileImage?: BackendImageAsset;
  linkedInUrl?: string;
  githubUrl?: string;
  resume?: string | null;
  visibility?: boolean;
}

interface BackendHero {
  greeting: string;
  heading: string;
  description: string;
  designation: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  heroImage?: BackendImageAsset;
  socialLinks?: string[];
  visible: boolean;
}

interface BackendAbout {
  biography: string[];
  careerObjective: string;
  interests: string[];
  introduction: string;
  profileImage?: BackendImageAsset;
  visible: boolean;
}

interface BackendFooter {
  description: string;
  copyrightText: string;
  quickLinks?: Array<{ label: string; url: string; external?: boolean }>;
  contactInformation?: { email?: string; phone?: string; location?: string };
  visible: boolean;
}

interface BackendSeoSettings {
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  siteUrl: string;
  keywords?: string[];
  openGraphImage?: BackendImageAsset;
  twitterCardType: "summary" | "summary_large_image";
  indexingEnabled: boolean;
}

interface BackendPageSeo {
  _id: string;
  pagePath: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  keywords?: string[];
  indexingEnabled: boolean;
}

interface BackendNav {
  _id: string;
  label: string;
  url: string;
  displayOrder: number;
  visible: boolean;
  external: boolean;
}

interface BackendResume {
  _id: string;
  fileName: string;
  fileUrl?: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  active: boolean;
}

function mapPageSeo(doc: BackendPageSeo): AdminPageSeoRecord {
  return {
    id: doc._id,
    pageKey: doc.pagePath === "/" ? "Homepage" : doc.pagePath,
    routePath: doc.pagePath,
    seoTitle: doc.metaTitle,
    metaDescription: doc.metaDescription,
    focusKeyword: (doc.keywords || []).join(", "),
    canonicalUrl: doc.canonicalUrl || "",
    robotsIndex: doc.indexingEnabled,
    robotsFollow: true,
  };
}

function mapNav(doc: BackendNav): AdminNavigationRecord {
  return {
    id: doc._id,
    label: doc.label,
    url: doc.url,
    displayOrder: doc.displayOrder,
    visible: doc.visible,
    isExternal: doc.external,
  };
}

function mapResume(doc: BackendResume): AdminResumeRecord {
  return {
    id: doc._id,
    fileName: doc.fileName,
    fileUrl: doc.fileUrl || "",
    fileType: doc.fileType,
    fileSize: doc.fileSize,
    uploadedAt: doc.uploadedAt,
    active: doc.active,
  };
}

export async function getAdminProfile(): Promise<AdminProfileRecord> {
  const res = await apiFetch<BackendProfile>("/admin/profile");
  const d = res.data;
  return {
    fullName: d.fullName,
    designation: d.designation,
    email: d.email,
    phone: d.phone || "",
    location: d.location,
    shortIntroduction: d.introduction,
    profileImageUrl: d.profileImage?.url || "",
    linkedinUrl: d.linkedInUrl || "",
    githubUrl: d.githubUrl || "",
    resumeReference: d.resume ? String(d.resume) : "",
    resumeId: d.resume || null,
    visibility: d.visibility ?? true,
  };
}

export async function updateAdminProfile(
  payload: AdminProfileRecord
): Promise<AdminProfileRecord> {
  await apiFetch<BackendProfile>("/admin/profile", {
    method: "PUT",
    body: JSON.stringify({
      fullName: payload.fullName,
      designation: payload.designation,
      email: payload.email,
      phone: payload.phone,
      location: payload.location,
      introduction: payload.shortIntroduction,
      profileImage: {
        url: payload.profileImageUrl,
        alt: `${payload.fullName} portrait`,
        isPlaceholder: payload.profileImageUrl.includes("placeholder"),
      },
      linkedInUrl: payload.linkedinUrl,
      githubUrl: payload.githubUrl,
      resume: payload.resumeId ?? null,
      visibility: payload.visibility ?? true,
    }),
  });
  await triggerPortfolioRevalidation();
  return getAdminProfile();
}

export async function getAdminHero(): Promise<AdminHeroRecord> {
  const res = await apiFetch<BackendHero>("/admin/hero");
  const d = res.data;
  return {
    greetingText: d.greeting,
    mainHeading: d.heading,
    supportingDescription: d.description,
    designation: d.designation,
    primaryCtaLabel: d.primaryCta?.label || "Explore My Work",
    primaryCtaHref: d.primaryCta?.href || "/projects",
    secondaryCtaLabel: d.secondaryCta?.label || "Let's Connect",
    secondaryCtaHref: d.secondaryCta?.href || "/contact",
    heroImageUrl: d.heroImage?.url || "",
    showSocialLinks: (d.socialLinks?.length ?? 0) >= 0,
    visible: d.visible,
  };
}

export async function updateAdminHero(
  payload: AdminHeroRecord
): Promise<AdminHeroRecord> {
  await apiFetch<BackendHero>("/admin/hero", {
    method: "PUT",
    body: JSON.stringify({
      greeting: payload.greetingText,
      heading: payload.mainHeading,
      description: payload.supportingDescription,
      designation: payload.designation,
      primaryCta: {
        label: payload.primaryCtaLabel,
        href: payload.primaryCtaHref,
      },
      secondaryCta: {
        label: payload.secondaryCtaLabel,
        href: payload.secondaryCtaHref,
      },
      heroImage: {
        url: payload.heroImageUrl,
        alt: "Hero portrait",
        isPlaceholder: payload.heroImageUrl.includes("placeholder"),
      },
      visible: payload.visible,
    }),
  });
  await triggerPortfolioRevalidation();
  return getAdminHero();
}

export async function getAdminAbout(): Promise<AdminAboutRecord> {
  const res = await apiFetch<BackendAbout>("/admin/about");
  const d = res.data;
  return {
    biography: (d.biography || []).join("\n\n"),
    careerObjective: d.careerObjective,
    professionalInterests: (d.interests || []).join(", "),
    personalIntroduction: d.introduction,
    profileImageUrl: d.profileImage?.url || "",
    visible: d.visible,
  };
}

export async function updateAdminAbout(
  payload: AdminAboutRecord
): Promise<AdminAboutRecord> {
  const paragraphs = payload.biography
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const interests = payload.professionalInterests
    .split(",")
    .map((i) => i.trim())
    .filter(Boolean);

  await apiFetch<BackendAbout>("/admin/about", {
    method: "PUT",
    body: JSON.stringify({
      biography: paragraphs.length > 0 ? paragraphs : [payload.biography],
      careerObjective: payload.careerObjective,
      interests,
      introduction: payload.personalIntroduction,
      profileImage: {
        url: payload.profileImageUrl,
        alt: "About portrait",
        isPlaceholder: payload.profileImageUrl.includes("placeholder"),
      },
      visible: payload.visible,
    }),
  });
  await triggerPortfolioRevalidation();
  return getAdminAbout();
}

export async function getResumeRecords(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminResumeRecord>> {
  const res = await apiFetchPaginated<BackendResume>("/admin/resume", {
    params: { ...params },
  });
  return {
    items: res.data.map(mapResume),
    pagination: res.pagination,
  };
}

export async function setActiveResumeRecord(
  id: string
): Promise<AdminResumeRecord> {
  const res = await apiFetch<BackendResume>(`/admin/resume/${id}/active`, {
    method: "PATCH",
  });
  await triggerPortfolioRevalidation();
  return mapResume(res.data);
}

export async function deleteResumeRecord(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/resume/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getNavigationItems(
  params: AdminListParams = {}
): Promise<AdminListResult<AdminNavigationRecord>> {
  const res = await apiFetchPaginated<BackendNav>("/admin/navigation", {
    params: { limit: 50, ...params },
  });
  return {
    items: res.data.map(mapNav),
    pagination: res.pagination,
  };
}

export async function createNavigationItem(
  payload: Omit<AdminNavigationRecord, "id">
): Promise<AdminNavigationRecord> {
  const res = await apiFetch<BackendNav>("/admin/navigation", {
    method: "POST",
    body: JSON.stringify({
      label: payload.label,
      url: payload.url,
      displayOrder: payload.displayOrder,
      visible: payload.visible,
      external: payload.isExternal,
    }),
  });
  await triggerPortfolioRevalidation();
  return mapNav(res.data);
}

export async function updateNavigationItem(
  id: string,
  payload: Partial<AdminNavigationRecord>
): Promise<AdminNavigationRecord> {
  const res = await apiFetch<BackendNav>(`/admin/navigation/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      ...(payload.label !== undefined ? { label: payload.label } : {}),
      ...(payload.url !== undefined ? { url: payload.url } : {}),
      ...(payload.displayOrder !== undefined
        ? { displayOrder: payload.displayOrder }
        : {}),
      ...(payload.visible !== undefined ? { visible: payload.visible } : {}),
      ...(payload.isExternal !== undefined
        ? { external: payload.isExternal }
        : {}),
    }),
  });
  await triggerPortfolioRevalidation();
  return mapNav(res.data);
}

export async function deleteNavigationItem(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/navigation/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getAdminFooter(): Promise<AdminFooterRecord> {
  const res = await apiFetch<BackendFooter>("/admin/footer");
  const d = res.data;
  const info = d.contactInformation || {};
  return {
    description: d.description,
    copyrightText: d.copyrightText,
    quickLinksSummary: (d.quickLinks || []).map((q) => q.label).join(", "),
    socialLinksSummary: "Managed in Social Links module",
    contactInfoSummary: [info.location, info.email].filter(Boolean).join(" · "),
    visible: d.visible,
  };
}

export async function updateAdminFooter(
  payload: AdminFooterRecord
): Promise<AdminFooterRecord> {
  const [locationPart, emailPart] = payload.contactInfoSummary
    .split("·")
    .map((s) => s.trim());

  await apiFetch<BackendFooter>("/admin/footer", {
    method: "PATCH",
    body: JSON.stringify({
      description: payload.description,
      copyrightText: payload.copyrightText,
      contactInformation: {
        location: locationPart || "",
        email: emailPart && emailPart.includes("@") ? emailPart : "",
        phone: "",
      },
      visible: payload.visible,
    }),
  });
  await triggerPortfolioRevalidation();
  return getAdminFooter();
}

export async function getSeoSettings(): Promise<AdminSeoSettingsRecord> {
  const [globalRes, pagesRes] = await Promise.all([
    apiFetch<BackendSeoSettings>("/admin/seo"),
    apiFetchPaginated<BackendPageSeo>("/admin/page-seo", {
      params: { limit: 50 },
    }),
  ]);

  const g = globalRes.data;
  return {
    defaultMetaTitle: g.defaultMetaTitle,
    defaultMetaDescription: g.defaultMetaDescription,
    siteUrl: g.siteUrl,
    defaultKeywords: (g.keywords || []).join(", "),
    ogImageUrl: g.openGraphImage?.url || "",
    twitterCardType: g.twitterCardType,
    allowIndexing: g.indexingEnabled,
    allowFollow: g.indexingEnabled,
    pageOverrides: pagesRes.data.map(mapPageSeo),
  };
}

export async function updateSeoSettings(
  payload: Omit<AdminSeoSettingsRecord, "pageOverrides">
): Promise<AdminSeoSettingsRecord> {
  const keywords = payload.defaultKeywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  await apiFetch<BackendSeoSettings>("/admin/seo", {
    method: "PUT",
    body: JSON.stringify({
      defaultMetaTitle: payload.defaultMetaTitle,
      defaultMetaDescription: payload.defaultMetaDescription,
      siteUrl: payload.siteUrl,
      keywords,
      openGraphImage: {
        url: payload.ogImageUrl,
        alt: payload.defaultMetaTitle,
      },
      twitterCardType: payload.twitterCardType,
      indexingEnabled: payload.allowIndexing,
    }),
  });
  await triggerPortfolioRevalidation();
  return getSeoSettings();
}

export async function createPageSeoOverride(payload: {
  pagePath: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  focusKeyword?: string;
  indexingEnabled: boolean;
}): Promise<AdminPageSeoRecord> {
  const keywords = (payload.focusKeyword || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const res = await apiFetch<BackendPageSeo>("/admin/page-seo", {
    method: "POST",
    body: JSON.stringify({
      pagePath: payload.pagePath,
      metaTitle: payload.metaTitle,
      metaDescription: payload.metaDescription,
      canonicalUrl: payload.canonicalUrl || "",
      keywords,
      indexingEnabled: payload.indexingEnabled,
    }),
  });
  await triggerPortfolioRevalidation();
  return mapPageSeo(res.data);
}

export async function updatePageSeoOverride(
  id: string,
  payload: Partial<AdminPageSeoRecord>
): Promise<AdminPageSeoRecord> {
  const keywords =
    payload.focusKeyword !== undefined
      ? payload.focusKeyword
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

  const res = await apiFetch<BackendPageSeo>(`/admin/page-seo/${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      ...(payload.seoTitle !== undefined ? { metaTitle: payload.seoTitle } : {}),
      ...(payload.metaDescription !== undefined
        ? { metaDescription: payload.metaDescription }
        : {}),
      ...(payload.canonicalUrl !== undefined
        ? { canonicalUrl: payload.canonicalUrl }
        : {}),
      ...(keywords !== undefined ? { keywords } : {}),
      ...(payload.robotsIndex !== undefined
        ? { indexingEnabled: payload.robotsIndex }
        : {}),
    }),
  });
  await triggerPortfolioRevalidation();
  return mapPageSeo(res.data);
}

export async function deletePageSeoOverride(id: string): Promise<void> {
  await apiFetch<{ id: string }>(`/admin/page-seo/${id}`, {
    method: "DELETE",
  });
  await triggerPortfolioRevalidation();
}

export async function getThemeSettings(): Promise<AdminThemeSettingsRecord> {
  const res = await apiFetch<AdminThemeSettingsRecord>("/admin/theme");
  return res.data;
}

export async function updateThemeSettings(payload: {
  activeTheme: "light" | "dark";
}): Promise<AdminThemeSettingsRecord> {
  const res = await apiFetch<AdminThemeSettingsRecord>("/admin/theme", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  await triggerPortfolioRevalidation();
  return res.data;
}

export async function getWebsiteSettings(): Promise<AdminWebsiteSettingsRecord> {
  const res = await apiFetch<AdminWebsiteSettingsRecord>("/admin/settings");
  return res.data;
}

export async function updateWebsiteSettings(
  payload: AdminWebsiteSettingsRecord
): Promise<AdminWebsiteSettingsRecord> {
  const res = await apiFetch<AdminWebsiteSettingsRecord>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  await triggerPortfolioRevalidation();
  return res.data;
}
