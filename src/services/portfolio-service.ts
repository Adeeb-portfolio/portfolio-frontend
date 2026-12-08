import {
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_NAVIGATION,
  DEFAULT_SECTION_VISIBILITY,
} from "@/config/portfolio-defaults";
import { SITE_CONFIG } from "@/config/site";
import { fetchPublicEndpoint } from "@/services/public-api";
import { getFeaturedProjects, getPublishedProjects } from "@/services/project-service";
import type {
  AboutData,
  AchievementItem,
  CertificationItem,
  ContactInfoData,
  EducationItem,
  ExperienceItem,
  FooterConfig,
  HeroData,
  NavigationItem,
  PortfolioBundle,
  ProfileData,
  SectionVisibilityConfig,
  SkillCategory,
  SkillItem,
  SocialLink,
} from "@/types/portfolio";

interface BackendProfile {
  fullName: string;
  designation: string;
  email: string;
  phone?: string;
  location: string;
  introduction: string;
  profileImage?: { url?: string; alt?: string; isPlaceholder?: boolean };
  linkedInUrl?: string;
  githubUrl?: string;
  resume?: {
    fileName: string;
    fileUrl: string;
  } | null;
  visibility?: boolean;
}

interface BackendHero {
  greeting: string;
  heading: string;
  description: string;
  designation: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  heroImage?: { url?: string; alt?: string; isPlaceholder?: boolean };
  socialLinks?: Array<{
    id: string;
    platform: string;
    url: string;
    displayOrder: number;
  }>;
  visible: boolean;
}

interface BackendAbout {
  biography: string[];
  careerObjective: string;
  interests: string[];
  introduction: string;
  profileImage?: { url?: string; alt?: string; isPlaceholder?: boolean };
  visible: boolean;
}

interface BackendSkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
}

interface BackendSkill {
  id: string;
  name: string;
  description: string;
  category: { id: string; name: string; slug: string };
  icon: string;
  proficiencyLevel?: string;
  featured: boolean;
  displayOrder: number;
}

interface BackendExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  responsibilities: string[];
  technologies: string[];
  displayOrder: number;
}

interface BackendEducation {
  id: string;
  institution: string;
  university: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  description?: string;
  displayOrder: number;
}

interface BackendCertification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateImage?: { url?: string; alt?: string };
  displayOrder: number;
}

interface BackendAchievement {
  id: string;
  title: string;
  description: string;
  organization: string;
  achievementDate: string;
  supportingImage?: { url?: string; alt?: string };
  displayOrder: number;
}

interface BackendSocialLink {
  id: string;
  platform: string;
  url: string;
  displayOrder: number;
}

interface BackendNavigation {
  id: string;
  label: string;
  url: string;
  displayOrder: number;
}

interface BackendFooter {
  description: string;
  copyrightText: string;
  quickLinks?: Array<{ label: string; url: string; external?: boolean }>;
  visible: boolean;
}

function mapSocialPlatform(label: string): SocialLink["platform"] {
  const lower = label.toLowerCase();
  if (lower.includes("github")) return "github";
  if (lower.includes("linkedin")) return "linkedin";
  if (lower.includes("mail") || lower.includes("email")) return "email";
  if (lower.includes("twitter") || lower === "x") return "x";
  return "website";
}

function mapSocialList(items: BackendSocialLink[] = []): SocialLink[] {
  return items.map((item) => ({
    id: item.id,
    platform: mapSocialPlatform(item.platform),
    label: item.platform,
    url: item.url,
    visible: true,
    displayOrder: item.displayOrder,
  }));
}

export interface PortfolioResult extends PortfolioBundle {
  apiAvailable: boolean;
}

export async function getSocialLinks(): Promise<{
  ok: boolean;
  items: SocialLink[];
}> {
  const res = await fetchPublicEndpoint<BackendSocialLink[]>("/public/social-links");
  return {
    ok: res.ok,
    items: mapSocialList(res.data || []),
  };
}

export async function getNavigationItems(): Promise<NavigationItem[]> {
  const res = await fetchPublicEndpoint<BackendNavigation[]>("/public/navigation");
  if (!res.ok || !res.data || res.data.length === 0) {
    return DEFAULT_NAVIGATION;
  }
  return res.data.map((n) => ({
    id: n.id,
    label: n.label,
    href: n.url,
    visible: true,
    displayOrder: n.displayOrder,
  }));
}

export async function getProfile(): Promise<{
  ok: boolean;
  profile: ProfileData;
}> {
  const [profileRes, socialRes] = await Promise.all([
    fetchPublicEndpoint<BackendProfile | null>("/public/profile"),
    getSocialLinks(),
  ]);

  const d = profileRes.data;
  const fallbackWordmark = "M. Adeeb";

  if (!profileRes.ok || !d) {
    return {
      ok: profileRes.ok,
      profile: {
        fullName: SITE_CONFIG.name,
        wordmark: fallbackWordmark,
        designation: SITE_CONFIG.designation,
        location: SITE_CONFIG.location,
        availabilityStatus: "Software Engineer",
        emailPlaceholder: "contact@mohammadadeeb.dev",
        profileImage: {
          url: "/images/profile-placeholder.svg",
          alt: `${SITE_CONFIG.name} portrait`,
          isPlaceholder: true,
        },
        resumeUrl: null,
        resumeLabel: "Download Resume",
        socialLinks: socialRes.items,
      },
    };
  }

  return {
    ok: true,
    profile: {
      fullName: d.fullName,
      wordmark: d.fullName.startsWith("Mohammad ")
        ? `M. ${d.fullName.slice("Mohammad ".length)}`
        : d.fullName,
      designation: d.designation,
      location: d.location,
      availabilityStatus: "Available for Engineering Collaborations",
      emailPlaceholder: d.email,
      phone: d.phone || "",
      profileImage: {
        url: d.profileImage?.url || "/images/profile-placeholder.svg",
        alt: d.profileImage?.alt || `${d.fullName} portrait`,
        isPlaceholder: d.profileImage?.isPlaceholder,
      },
      resumeUrl: d.resume?.fileUrl || null,
      resumeLabel: "Download Resume",
      socialLinks: socialRes.items,
    },
  };
}

export async function getHero(): Promise<HeroData | null> {
  const res = await fetchPublicEndpoint<BackendHero | null>("/public/hero");
  const d = res.data;
  if (!res.ok || !d) return null;

  return {
    introLabel: d.greeting,
    heading: d.heading,
    designation: d.designation,
    supportingText: d.description,
    primaryCtaLabel: d.primaryCta?.label || "Explore My Work",
    primaryCtaHref: d.primaryCta?.href || "/projects",
    secondaryCtaLabel: d.secondaryCta?.label || "Let's Connect",
    secondaryCtaHref: d.secondaryCta?.href || "/contact",
    showResumeButton: true,
    visible: d.visible,
  };
}

export async function getAbout(): Promise<{ ok: boolean; about: AboutData | null }> {
  const res = await fetchPublicEndpoint<BackendAbout | null>("/public/about");
  const d = res.data;
  if (!res.ok || !d) return { ok: res.ok, about: null };

  return {
    ok: true,
    about: {
      eyebrow: "About & Philosophy",
      heading: "Building Structured Web Systems & Exploring Intelligent Software",
      biography: d.biography || [],
      careerObjective: d.careerObjective,
      developmentPhilosophy: d.introduction,
      technicalInterests: d.interests || [],
      personalInterests: [],
      backgroundSummary: d.introduction,
      visible: d.visible,
    },
  };
}

export async function getSkillCategories(): Promise<{
  ok: boolean;
  items: SkillCategory[];
}> {
  const res = await fetchPublicEndpoint<BackendSkillCategory[]>(
    "/public/skill-categories"
  );
  return {
    ok: res.ok,
    items: (res.data || []).map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      displayOrder: c.displayOrder,
      visible: true,
    })),
  };
}

export async function getSkills(): Promise<{ ok: boolean; items: SkillItem[] }> {
  const res = await fetchPublicEndpoint<BackendSkill[]>("/public/skills");
  return {
    ok: res.ok,
    items: (res.data || []).map((s) => ({
      id: s.id,
      name: s.name,
      categorySlug: s.category.slug,
      iconName: s.icon || "Code2",
      description: s.description,
      proficiency: s.proficiencyLevel,
      featured: s.featured,
      visible: true,
      displayOrder: s.displayOrder,
    })),
  };
}

export async function getExperienceList(): Promise<{
  ok: boolean;
  items: ExperienceItem[];
}> {
  const res = await fetchPublicEndpoint<BackendExperience[]>(
    "/public/experience"
  );
  return {
    ok: res.ok,
    items: (res.data || []).map((e) => ({
      id: e.id,
      company: e.companyName,
      designation: e.jobTitle,
      employmentType: e.employmentType,
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      currentlyWorking: e.currentlyWorking,
      description:
        e.responsibilities?.[0] ||
        `${e.jobTitle} at ${e.companyName}, ${e.location}.`,
      responsibilities: e.responsibilities || [],
      technologies: e.technologies || [],
      visible: true,
      displayOrder: e.displayOrder,
    })),
  };
}

export async function getEducationList(): Promise<{
  ok: boolean;
  items: EducationItem[];
}> {
  const res = await fetchPublicEndpoint<BackendEducation[]>("/public/education");
  return {
    ok: res.ok,
    items: (res.data || []).map((e) => ({
      id: e.id,
      degree: e.degree,
      institution: e.institution,
      university: e.university,
      location: "",
      startYear: e.startYear,
      endYear: e.endYear,
      description: e.description,
      visible: true,
      displayOrder: e.displayOrder,
    })),
  };
}

export async function getCertificationsList(): Promise<{
  ok: boolean;
  items: CertificationItem[];
}> {
  const res = await fetchPublicEndpoint<BackendCertification[]>(
    "/public/certifications"
  );
  return {
    ok: res.ok,
    items: (res.data || []).map((c) => ({
      id: c.id,
      name: c.name,
      issuingOrganization: c.issuingOrganization,
      issueDate: c.issueDate,
      credentialId: c.credentialId,
      verificationUrl: c.credentialUrl,
      image: c.certificateImage?.url
        ? { url: c.certificateImage.url, alt: c.name }
        : undefined,
      visible: true,
      displayOrder: c.displayOrder,
    })),
  };
}

export async function getAchievementsList(): Promise<AchievementItem[]> {
  const res = await fetchPublicEndpoint<BackendAchievement[]>(
    "/public/achievements"
  );
  return (res.data || []).map((a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    date: a.achievementDate,
    image: a.supportingImage?.url
      ? { url: a.supportingImage.url, alt: a.title }
      : undefined,
    visible: true,
    displayOrder: a.displayOrder,
  }));
}

export async function getFooterConfig(): Promise<FooterConfig> {
  const [footerRes, navItems] = await Promise.all([
    fetchPublicEndpoint<BackendFooter | null>("/public/footer"),
    getNavigationItems(),
  ]);

  const d = footerRes.data;
  if (!footerRes.ok || !d) {
    return {
      ...DEFAULT_FOOTER_CONFIG,
      quickLinks: navItems,
    };
  }

  return {
    tagline: d.description,
    copyrightName: d.copyrightText.replace(/^©\s*\d{4}\s*/i, "").replace(/\. All rights reserved\.$/i, "") || SITE_CONFIG.name,
    showBackToTop: true,
    quickLinks:
      d.quickLinks && d.quickLinks.length > 0
        ? d.quickLinks.map((q, idx) => ({
            id: `footer-nav-${idx}`,
            label: q.label,
            href: q.url,
            visible: true,
            displayOrder: idx + 1,
          }))
        : navItems,
  };
}

export async function getContactInfo(): Promise<ContactInfoData> {
  const { profile } = await getProfile();
  return {
    eyebrow: "Get In Touch",
    heading: "Let's Create Something Meaningful.",
    description:
      "Have a full-stack product idea, technical collaboration, or software engineering opportunity in mind? Send a message directly using the form.",
    location: profile.location,
    emailPlaceholder: profile.emailPlaceholder,
    phone: profile.phone,
    availabilityNote: profile.availabilityStatus,
    responseNote:
      "Messages sent through this form are validated and stored directly in the CMS inbox.",
  };
}

export async function getSectionVisibility(): Promise<SectionVisibilityConfig> {
  return DEFAULT_SECTION_VISIBILITY;
}

export async function getPortfolioBundle(): Promise<PortfolioResult> {
  const [
    profileRes,
    hero,
    aboutRes,
    categoriesRes,
    skillsRes,
    projectsRes,
    expRes,
    eduRes,
    certRes,
    achievements,
    contactInfo,
    navigation,
    footer,
    sectionVisibility,
  ] = await Promise.all([
    getProfile(),
    getHero(),
    getAbout(),
    getSkillCategories(),
    getSkills(),
    getFeaturedProjects(4),
    getExperienceList(),
    getEducationList(),
    getCertificationsList(),
    getAchievementsList(),
    getContactInfo(),
    getNavigationItems(),
    getFooterConfig(),
    getSectionVisibility(),
  ]);

  const apiAvailable =
    profileRes.ok ||
    categoriesRes.ok ||
    skillsRes.ok ||
    projectsRes.ok ||
    expRes.ok ||
    eduRes.ok;

  const fallbackAbout: AboutData = aboutRes.about ?? {
    eyebrow: "About & Philosophy",
    heading: "Building Structured Web Systems & Exploring Intelligent Software",
    biography: [],
    careerObjective: "",
    developmentPhilosophy: "",
    technicalInterests: [],
    personalInterests: [],
    backgroundSummary: "",
    visible: false,
  };

  const fallbackHero: HeroData = hero ?? {
    introLabel: "HELLO, I'M",
    heading: "Engineering Ideas Into Digital Experiences.",
    designation: profileRes.profile.designation,
    supportingText: profileRes.profile.designation,
    primaryCtaLabel: "Explore My Work",
    primaryCtaHref: "/projects",
    secondaryCtaLabel: "Let's Connect",
    secondaryCtaHref: "/contact",
    showResumeButton: true,
    visible: Boolean(apiAvailable && hero !== null),
  };

  return {
    apiAvailable,
    profile: profileRes.profile,
    hero: fallbackHero,
    about: fallbackAbout,
    skillCategories: categoriesRes.items,
    skills: skillsRes.items,
    projects: projectsRes.items,
    experiences: expRes.items,
    education: eduRes.items,
    certifications: certRes.items,
    achievements,
    contactInfo,
    navigation,
    footer,
    sectionVisibility,
  };
}

export { getPublishedProjects };
