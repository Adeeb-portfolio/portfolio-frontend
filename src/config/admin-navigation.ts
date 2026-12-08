export type AdminNavGroup = "Overview" | "Content Management" | "Settings";

export interface AdminNavItem {
  label: string;
  href: string;
  iconName: string;
  group: AdminNavGroup;
  description: string;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    iconName: "LayoutDashboard",
    group: "Overview",
    description: "Overview metrics, recent activity, and quick CMS actions.",
  },
  {
    label: "Profile",
    href: "/admin/profile",
    iconName: "UserCircle",
    group: "Content Management",
    description: "Manage identity, designation, location, and portrait slot.",
  },
  {
    label: "Hero Section",
    href: "/admin/hero",
    iconName: "Sparkles",
    group: "Content Management",
    description: "Manage homepage hero headline, CTAs, and visibility.",
  },
  {
    label: "About Section",
    href: "/admin/about",
    iconName: "FileText",
    group: "Content Management",
    description: "Edit biography, career objective, and core interests.",
  },
  {
    label: "Skills",
    href: "/admin/skills",
    iconName: "Cpu",
    group: "Content Management",
    description: "Manage technical skills, icons, ordering, and visibility.",
  },
  {
    label: "Skill Categories",
    href: "/admin/skill-categories",
    iconName: "FolderTree",
    group: "Content Management",
    description: "Organize skill groups and display ordering.",
  },
  {
    label: "Projects",
    href: "/admin/projects",
    iconName: "Briefcase",
    group: "Content Management",
    description: "Manage project records, slugs, media, and publishing.",
  },
  {
    label: "Experience",
    href: "/admin/experience",
    iconName: "Building2",
    group: "Content Management",
    description: "Manage work experience timeline and responsibilities.",
  },
  {
    label: "Education",
    href: "/admin/education",
    iconName: "GraduationCap",
    group: "Content Management",
    description: "Manage academic degrees, institutions, and timelines.",
  },
  {
    label: "Certifications",
    href: "/admin/certifications",
    iconName: "Award",
    group: "Content Management",
    description: "Manage verified certifications and credential URLs.",
  },
  {
    label: "Achievements",
    href: "/admin/achievements",
    iconName: "Trophy",
    group: "Content Management",
    description: "Manage notable achievements and supporting links.",
  },
  {
    label: "Social Links",
    href: "/admin/social-links",
    iconName: "Share2",
    group: "Content Management",
    description: "Manage GitHub, LinkedIn, Email, and external profiles.",
  },
  {
    label: "Contact Messages",
    href: "/admin/contact-messages",
    iconName: "Inbox",
    group: "Content Management",
    description: "Review demo inbox messages, read status, and details.",
  },
  {
    label: "Resume",
    href: "/admin/resume",
    iconName: "FileCheck2",
    group: "Content Management",
    description: "Preview and manage resume PDF slot (UI only).",
  },
  {
    label: "Navigation",
    href: "/admin/navigation",
    iconName: "Navigation",
    group: "Settings",
    description: "Configure navbar links, ordering, and visibility.",
  },
  {
    label: "Footer",
    href: "/admin/footer",
    iconName: "PanelBottom",
    group: "Settings",
    description: "Manage footer description, copyright, and quick links.",
  },
  {
    label: "SEO Settings",
    href: "/admin/seo",
    iconName: "Globe",
    group: "Settings",
    description: "Configure global and page-level SEO metadata.",
  },
  {
    label: "Theme Settings",
    href: "/admin/theme",
    iconName: "Palette",
    group: "Settings",
    description: "Preview Light/Dark palettes and typography tokens.",
  },
  {
    label: "Website Settings",
    href: "/admin/settings",
    iconName: "Settings",
    group: "Settings",
    description: "Configure global site identity, timezone, and maintenance UI.",
  },
];

export function getAdminRouteMeta(pathname: string) {
  return (
    ADMIN_NAV_ITEMS.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? {
      label: "Admin CMS",
      href: "/admin/dashboard",
      iconName: "LayoutDashboard",
      group: "Overview" as AdminNavGroup,
      description: "Portfolio Content Management System",
    }
  );
}
