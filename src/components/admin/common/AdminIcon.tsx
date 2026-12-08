import {
  Award,
  Briefcase,
  Building2,
  Code2,
  Cpu,
  FileCheck2,
  FileText,
  FolderTree,
  Globe,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Mail,
  Navigation,
  Palette,
  PanelBottom,
  Settings,
  Share2,
  Sparkles,
  Trophy,
  UserCircle,
} from "lucide-react";

const ADMIN_ICON_MAP = {
  Award,
  Briefcase,
  Building2,
  Code2,
  Cpu,
  FileCheck2,
  FileText,
  FolderTree,
  Globe,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Mail,
  Navigation,
  Palette,
  PanelBottom,
  Settings,
  Share2,
  Sparkles,
  Trophy,
  UserCircle,
} as const;

export function AdminIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon =
    ADMIN_ICON_MAP[name as keyof typeof ADMIN_ICON_MAP] ?? LayoutDashboard;
  return <Icon className={className} aria-hidden="true" />;
}
