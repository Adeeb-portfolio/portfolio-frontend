import type { PaginationMeta } from "@/types";

export type AdminContentStatus = "published" | "draft";

export interface AdminProfileRecord {
  fullName: string;
  designation: string;
  email: string;
  phone: string;
  location: string;
  shortIntroduction: string;
  profileImageUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  resumeReference: string;
  resumeId?: string | null;
  visibility?: boolean;
}

export interface AdminHeroRecord {
  greetingText: string;
  mainHeading: string;
  supportingDescription: string;
  designation: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  heroImageUrl: string;
  showSocialLinks: boolean;
  visible: boolean;
}

export interface AdminAboutRecord {
  biography: string;
  careerObjective: string;
  professionalInterests: string;
  personalIntroduction: string;
  profileImageUrl: string;
  visible: boolean;
}

export interface AdminSkillCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  displayOrder: number;
  visible: boolean;
  status?: "active" | "inactive";
}

export interface AdminSkillRecord {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  description: string;
  iconName: string;
  proficiencyLevel?: string;
  featured: boolean;
  displayOrder: number;
  visible: boolean;
  status?: "active" | "inactive";
}

export interface AdminProjectRecord {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  coverImageUrl: string;
  galleryImages: string[];
  technologies: string[];
  category: string;
  githubUrl: string;
  liveDemoUrl: string;
  featured: boolean;
  status: AdminContentStatus;
  visible: boolean;
  displayOrder: number;
  startDate: string;
  completionDate: string;
}

export interface AdminExperienceRecord {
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
  visible: boolean;
}

export interface AdminEducationRecord {
  id: string;
  institution: string;
  university: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  description: string;
  displayOrder: number;
  visible: boolean;
}

export interface AdminCertificationRecord {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate: string;
  credentialId: string;
  credentialUrl: string;
  certificateImageUrl: string;
  displayOrder?: number;
  visible: boolean;
}

export interface AdminAchievementRecord {
  id: string;
  title: string;
  description: string;
  organization: string;
  achievementDate: string;
  supportingImageUrl: string;
  externalUrl: string;
  displayOrder?: number;
  visible: boolean;
}

export interface AdminSocialLinkRecord {
  id: string;
  platform: string;
  url: string;
  iconName: string;
  displayOrder: number;
  visible: boolean;
}

export interface AdminContactMessageRecord {
  id: string;
  senderName: string;
  email: string;
  subject: string;
  message: string;
  receivedDate: string;
  status: "unread" | "read" | "archived";
  read: boolean;
}

export interface AdminResumeRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  active: boolean;
}

export interface AdminNavigationRecord {
  id: string;
  label: string;
  url: string;
  displayOrder: number;
  visible: boolean;
  isExternal: boolean;
}

export interface AdminFooterRecord {
  description: string;
  copyrightText: string;
  quickLinksSummary: string;
  socialLinksSummary: string;
  contactInfoSummary: string;
  visible: boolean;
}

export interface AdminPageSeoRecord {
  id: string;
  pageKey: string;
  routePath: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
}

export interface AdminSeoSettingsRecord {
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  siteUrl: string;
  defaultKeywords: string;
  ogImageUrl: string;
  twitterCardType: "summary" | "summary_large_image";
  allowIndexing: boolean;
  allowFollow: boolean;
  pageOverrides: AdminPageSeoRecord[];
}

export interface AdminThemeSettingsRecord {
  activeTheme: "light" | "dark";
  lightTheme: Record<string, string>;
  darkTheme: Record<string, string>;
  typography: {
    headingFont: string;
    bodyFont: string;
    monoFont: string;
  };
}

export interface AdminWebsiteSettingsRecord {
  websiteName: string;
  websiteUrl: string;
  contactEmail: string;
  contactPhone: string;
  defaultLocation: string;
  maintenanceMode: boolean;
  defaultLanguage: string;
  timezone: string;
}

export interface AdminDashboardSummary {
  counts: {
    totalProjects: number;
    publishedProjects: number;
    draftProjects: number;
    totalSkills: number;
    totalExperience: number;
    totalEducation: number;
    totalCertifications: number;
    totalAchievements: number;
    totalContactMessages: number;
    unreadContactMessages: number;
  };
  recentProjects: Array<{
    _id: string;
    title: string;
    slug: string;
    category: string;
    status: AdminContentStatus;
    featured: boolean;
    visible: boolean;
    updatedAt: string;
  }>;
  recentMessages: Array<{
    _id: string;
    senderName: string;
    email: string;
    subject: string;
    status: "unread" | "read" | "archived";
    receivedAt: string;
  }>;
}

export interface AdminListResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface AdminListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  order?: "asc" | "desc";
  status?: string;
  visible?: "true" | "false";
  featured?: "true" | "false";
  category?: string;
}
