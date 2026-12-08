import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { ProjectsDirectory } from "@/components/portfolio/ProjectsDirectory";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import {
  getProjectCategories,
  getPublishedProjects,
} from "@/services/project-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/projects", {
    title: "Projects",
    description:
      "Browse portfolio projects by Mohammad Adeeb across full-stack web applications, MERN stack systems, and AI/Data Science workflows.",
  });
}

async function ProjectsPageContent() {
  const [projectsRes, categories] = await Promise.all([
    getPublishedProjects(),
    getProjectCategories(),
  ]);

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      <Container className="space-y-12">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Projects" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">Selected Portfolio</span>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            Projects Archive
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
            Architectural web systems and AI/Data Science explorations published
            through the Admin CMS.
          </p>
        </header>

        {!projectsRes.ok ? (
          <BackendUnavailableBanner section="projects archive" />
        ) : (
          <ProjectsDirectory
            projects={projectsRes.items}
            categories={categories}
          />
        )}
      </Container>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading projects archive...
        </Container>
      }
    >
      <ProjectsPageContent />
    </Suspense>
  );
}
