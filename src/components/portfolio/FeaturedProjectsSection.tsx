import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { buttonStyles } from "@/components/ui/Button";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import type { ProjectItem } from "@/types/portfolio";

interface FeaturedProjectsSectionProps {
  projects: ProjectItem[];
}

export function FeaturedProjectsSection({
  projects,
}: FeaturedProjectsSectionProps) {
  if (projects.length === 0) {
    return null;
  }

  const [leadProject, ...secondaryProjects] = projects;

  return (
    <section className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            index="03"
            eyebrow="Selected Work"
            title="Architectural Project Gallery"
            description="Sample portfolio entries prepared for CMS integration. Each project opens a dedicated detail page."
          />
          <Link
            href="/projects"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            <span>View All Projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-8">
          <ProjectCard project={leadProject} featuredLayout />

          {secondaryProjects.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {secondaryProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
