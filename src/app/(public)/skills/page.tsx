import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { SkillsDirectory } from "@/components/portfolio/SkillsDirectory";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import { getSkillCategories, getSkills } from "@/services/portfolio-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/skills", {
    title: "Technical Skills",
    description:
      "Explore Mohammad Adeeb's technical stack across Frontend Development, Backend Engineering, Programming Languages, Databases, Data Science, Machine Learning & AI, and Developer Tools.",
  });
}

async function SkillsPageContent() {
  const [categoriesRes, skillsRes] = await Promise.all([
    getSkillCategories(),
    getSkills(),
  ]);

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      <Container className="space-y-12">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Skills" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">Technical Directory</span>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            Skills & Engineering Stack
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
            Organized across full-stack web engineering, databases, data science,
            and machine learning foundations. Categories and skills are structured
            for dynamic CMS management.
          </p>
        </header>

        {!categoriesRes.ok || !skillsRes.ok ? (
          <BackendUnavailableBanner section="skills directory" />
        ) : (
          <SkillsDirectory
            categories={categoriesRes.items}
            skills={skillsRes.items}
          />
        )}
      </Container>
    </div>
  );
}

export default function SkillsPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading technical skills...
        </Container>
      }
    >
      <SkillsPageContent />
    </Suspense>
  );
}
