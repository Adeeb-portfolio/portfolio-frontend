export type ContentStatus = "published" | "draft";

export interface ImageAsset {
  url: string;
  alt: string;
  isPlaceholder?: boolean;
}

export interface SocialLink {
  id: string;
  platform: "github" | "linkedin" | "email" | "x" | "website";
  label: string;
  url: string;
  visible: boolean;
  displayOrder: number;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  displayOrder: number;
}

export interface ProfileData {
  fullName: string;
  wordmark: string;
  designation: string;
  location: string;
  availabilityStatus: string;
  emailPlaceholder: string;
  phone?: string;
  profileImage: ImageAsset;
  resumeUrl: string | null;
  resumeLabel: string;
  socialLinks: SocialLink[];
}

export interface HeroData {
  introLabel: string;
  heading: string;
  designation: string;
  supportingText: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  showResumeButton: boolean;
  visible: boolean;
}

export interface AboutData {
  eyebrow: string;
  heading: string;
  biography: string[];
  careerObjective: string;
  developmentPhilosophy: string;
  technicalInterests: string[];
  personalInterests: string[];
  backgroundSummary: string;
  visible: boolean;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  visible: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  categorySlug: string;
  iconName: string;
  description?: string;
  proficiency?: string;
  featured: boolean;
  visible: boolean;
  displayOrder: number;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  category: string;
  technologies: string[];
  features: string[];
  coverImage: ImageAsset;
  screenshots: ImageAsset[];
  githubUrl?: string;
  liveDemoUrl?: string;
  featured: boolean;
  underDevelopment?: boolean;
  status: ContentStatus;
  isSampleData: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  designation: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  visible: boolean;
  displayOrder: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  university: string;
  location: string;
  startYear: string;
  endYear: string;
  description?: string;
  visible: boolean;
  displayOrder: number;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId?: string;
  verificationUrl?: string;
  image?: ImageAsset;
  visible: boolean;
  displayOrder: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  date: string;
  image?: ImageAsset;
  visible: boolean;
  displayOrder: number;
}

export interface ContactInfoData {
  eyebrow: string;
  heading: string;
  description: string;
  location: string;
  emailPlaceholder: string;
  phone?: string;
  availabilityNote: string;
  responseNote: string;
}

export interface FooterConfig {
  tagline: string;
  copyrightName: string;
  showBackToTop: boolean;
  quickLinks: NavigationItem[];
}

export interface SectionVisibilityConfig {
  hero: boolean;
  about: boolean;
  skills: boolean;
  projects: boolean;
  experience: boolean;
  education: boolean;
  certifications: boolean;
  contactCta: boolean;
}

export interface ContactSubmissionPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactSubmissionResult {
  submitted: boolean;
  status: "success" | "backend_unavailable" | "error";
  message: string;
}

export interface PortfolioBundle {
  profile: ProfileData;
  hero: HeroData;
  about: AboutData;
  skillCategories: SkillCategory[];
  skills: SkillItem[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  contactInfo: ContactInfoData;
  navigation: NavigationItem[];
  footer: FooterConfig;
  sectionVisibility: SectionVisibilityConfig;
}
