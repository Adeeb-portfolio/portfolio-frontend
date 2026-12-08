import {
  Atom,
  BarChart3,
  Braces,
  BrainCircuit,
  Code2,
  Database,
  GitBranch,
  Layers,
  Network,
  Palette,
  Server,
  Sparkles,
  Table,
  Terminal,
  Workflow,
  Wrench,
} from "lucide-react";

const ICON_MAP = {
  Atom,
  BarChart3,
  Braces,
  BrainCircuit,
  Code2,
  Database,
  GitBranch,
  Layers,
  Network,
  Palette,
  Server,
  Sparkles,
  Table,
  Terminal,
  Workflow,
  Wrench,
} as const;

interface SkillIconProps {
  name: string;
  className?: string;
}

export function SkillIcon({ name, className }: SkillIconProps) {
  const Icon =
    ICON_MAP[name as keyof typeof ICON_MAP] ?? Code2;
  return <Icon className={className} aria-hidden="true" />;
}
