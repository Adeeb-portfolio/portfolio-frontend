import { SITE_CONFIG } from "@/config/site";
import { resolveSocialImageUrl } from "@/lib/seo";
import type {
  AboutData,
  EducationItem,
  ExperienceItem,
  ProfileData,
  ProjectItem,
} from "@/types/portfolio";
import type { PublicSeoGlobals } from "@/services/seo-service";

function normalizeBaseUrl(url?: string): string {
  const base = (url && /^https?:\/\//i.test(url) ? url : SITE_CONFIG.siteUrl).trim();
  return base.replace(/\/$/, "");
}

function isHttpUrl(val?: string): val is string {
  return Boolean(val && /^https?:\/\//i.test(val.trim()));
}

/**
 * Safely serializes JSON-LD so `<` characters cannot break out of `<script>`.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildPersonJsonLd(options: {
  profile: ProfileData;
  experiences?: ExperienceItem[];
  education?: EducationItem[];
  siteUrl?: string;
}) {
  const baseUrl = normalizeBaseUrl(options.siteUrl);
  const { profile, experiences = [], education = [] } = options;

  const sameAs = profile.socialLinks
    .map((item) => item.url)
    .filter(isHttpUrl);

  const primaryOrg = experiences[0];
  const primaryEdu = education[0];

  const payload: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${baseUrl}/#person`,
    name: profile.fullName,
    jobTitle: profile.designation,
    url: baseUrl,
    image: resolveSocialImageUrl(profile.profileImage?.url),
  };

  if (profile.location) {
    payload.homeLocation = {
      "@type": "Place",
      name: profile.location,
    };
  }

  if (sameAs.length > 0) {
    payload.sameAs = sameAs;
  }

  if (primaryOrg?.company) {
    payload.worksFor = {
      "@type": "Organization",
      name: primaryOrg.company,
      ...(primaryOrg.location
        ? {
            location: {
              "@type": "Place",
              name: primaryOrg.location,
            },
          }
        : {}),
    };
  }

  if (primaryEdu?.university || primaryEdu?.institution) {
    payload.alumniOf = {
      "@type": "EducationalOrganization",
      name: primaryEdu.university || primaryEdu.institution,
      ...(primaryEdu.location
        ? {
            location: {
              "@type": "Place",
              name: primaryEdu.location,
            },
          }
        : {}),
    };
  }

  return payload;
}

export function buildWebsiteJsonLd(options: {
  profile: ProfileData;
  seoGlobals?: PublicSeoGlobals | null;
  siteUrl?: string;
}) {
  const baseUrl = normalizeBaseUrl(options.siteUrl || options.seoGlobals?.siteUrl);

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    name: options.profile.fullName,
    url: baseUrl,
    description:
      options.seoGlobals?.defaultMetaDescription ||
      `${options.profile.fullName} — ${options.profile.designation}`,
    author: {
      "@id": `${baseUrl}/#person`,
    },
  };
}

export function buildProfilePageJsonLd(options: {
  profile: ProfileData;
  about?: AboutData | null;
  pagePath?: string;
  siteUrl?: string;
}) {
  const baseUrl = normalizeBaseUrl(options.siteUrl);
  const path = options.pagePath === "/" ? "" : options.pagePath || "/about";

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${baseUrl}${path}`,
    name: `${options.profile.fullName} — About`,
    description:
      options.about?.backgroundSummary ||
      options.about?.careerObjective ||
      options.profile.designation,
    mainEntity: {
      "@id": `${baseUrl}/#person`,
      "@type": "Person",
      name: options.profile.fullName,
      jobTitle: options.profile.designation,
      url: baseUrl,
    },
  };
}

export function buildProjectJsonLd(options: {
  project: ProjectItem;
  profile: ProfileData;
  siteUrl?: string;
}) {
  const baseUrl = normalizeBaseUrl(options.siteUrl);
  const { project, profile } = options;
  const projectUrl = `${baseUrl}/projects/${encodeURIComponent(project.slug)}`;
  const isSourceProject = isHttpUrl(project.githubUrl);

  const payload: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": isSourceProject ? "SoftwareSourceCode" : "CreativeWork",
    name: project.title,
    description: project.shortDescription,
    url: projectUrl,
    image: resolveSocialImageUrl(project.coverImage?.url),
    author: {
      "@type": "Person",
      name: profile.fullName,
      url: baseUrl,
    },
    ...(project.technologies.length > 0
      ? { keywords: project.technologies.join(", ") }
      : {}),
    ...(project.createdAt ? { dateCreated: project.createdAt } : {}),
    ...(project.updatedAt ? { dateModified: project.updatedAt } : {}),
  };

  if (isSourceProject && project.githubUrl) {
    payload.codeRepository = project.githubUrl;
    if (project.technologies.length > 0) {
      payload.programmingLanguage = project.technologies;
    }
  }

  if (isHttpUrl(project.liveDemoUrl)) {
    payload.sameAs = project.liveDemoUrl;
  }

  return payload;
}

export function buildEducationListJsonLd(options: {
  educationList: EducationItem[];
  siteUrl?: string;
}) {
  const baseUrl = normalizeBaseUrl(options.siteUrl);

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url: `${baseUrl}/education`,
    name: "Academic Education",
    itemListElement: options.educationList.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "EducationalOrganization",
        name: item.university || item.institution,
        ...(item.location
          ? {
              location: {
                "@type": "Place",
                name: item.location,
              },
            }
          : {}),
        ...(item.institution && item.university && item.institution !== item.university
          ? {
              department: {
                "@type": "EducationalOrganization",
                name: item.institution,
              },
            }
          : {}),
        ...(item.description ? { description: item.description } : {}),
      },
    })),
  };
}

export function buildExperienceListJsonLd(options: {
  experiences: ExperienceItem[];
  profile: ProfileData;
  siteUrl?: string;
}) {
  const baseUrl = normalizeBaseUrl(options.siteUrl);

  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url: `${baseUrl}/experience`,
    name: "Professional Experience",
    itemListElement: options.experiences.map((exp, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "Organization",
        name: exp.company,
        ...(exp.location
          ? {
              location: {
                "@type": "Place",
                name: exp.location,
              },
            }
          : {}),
        employee: {
          "@type": "OrganizationRole",
          roleName: exp.designation,
          ...(exp.startDate ? { startDate: exp.startDate } : {}),
          ...(!exp.currentlyWorking && exp.endDate && exp.endDate !== "Present"
            ? { endDate: exp.endDate }
            : {}),
          employee: {
            "@type": "Person",
            name: options.profile.fullName,
          },
        },
      },
    })),
  };
}
