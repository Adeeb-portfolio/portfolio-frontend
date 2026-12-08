import type {
  FooterConfig,
  NavigationItem,
  SectionVisibilityConfig,
} from "@/types/portfolio";

export const DEFAULT_NAVIGATION: NavigationItem[] = [
  { id: "nav-home", label: "Home", href: "/", visible: true, displayOrder: 1 },
  { id: "nav-about", label: "About", href: "/about", visible: true, displayOrder: 2 },
  { id: "nav-skills", label: "Skills", href: "/skills", visible: true, displayOrder: 3 },
  { id: "nav-experience", label: "Experience", href: "/experience", visible: true, displayOrder: 4 },
  { id: "nav-projects", label: "Projects", href: "/projects", visible: true, displayOrder: 5 },
  { id: "nav-education", label: "Education", href: "/education", visible: true, displayOrder: 6 },
  { id: "nav-certifications", label: "Certifications", href: "/certifications", visible: true, displayOrder: 7 },
  { id: "nav-contact", label: "Contact", href: "/contact", visible: true, displayOrder: 8 },
];

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  tagline: "Architectural Precision Meets Digital Intelligence.",
  copyrightName: "Mohammad Adeeb",
  showBackToTop: true,
  quickLinks: DEFAULT_NAVIGATION,
};

export const DEFAULT_SECTION_VISIBILITY: SectionVisibilityConfig = {
  hero: true,
  about: true,
  skills: true,
  projects: true,
  experience: true,
  education: true,
  certifications: true,
  contactCta: true,
};

export const PROVISIONAL_SEO = {
  siteName: "Mohammad Adeeb",
  homeTitle: "Mohammad Adeeb | Full Stack Developer & AI/ML Enthusiast",
  homeDescription:
    "Explore the portfolio of Mohammad Adeeb, a Full Stack Developer and Data Science enthusiast building modern web applications and exploring AI and Machine Learning.",
} as const;
