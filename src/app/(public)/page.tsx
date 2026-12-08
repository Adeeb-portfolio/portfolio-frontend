import { Suspense } from "react";
import type { Metadata } from "next";
import { PROVISIONAL_SEO } from "@/config/portfolio-defaults";
import { resolvePublicPageMetadata, getPublicSeoGlobals } from "@/services/seo-service";
import { getPortfolioBundle } from "@/services/portfolio-service";
import { getFeaturedProjects } from "@/services/project-service";
import { buildPersonJsonLd, buildWebsiteJsonLd } from "@/lib/json-ld";
import { JsonLd } from "@/components/seo/JsonLd";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { AboutPreviewSection } from "@/components/portfolio/AboutPreviewSection";
import { SkillsPreviewSection } from "@/components/portfolio/SkillsPreviewSection";
import { FeaturedProjectsSection } from "@/components/portfolio/FeaturedProjectsSection";
import { ExperiencePreviewSection } from "@/components/portfolio/ExperiencePreviewSection";
import { EducationPreviewSection } from "@/components/portfolio/EducationPreviewSection";
import { CertificationsPreviewSection } from "@/components/portfolio/CertificationsPreviewSection";
import { ContactCtaSection } from "@/components/portfolio/ContactCtaSection";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/", {
    title: PROVISIONAL_SEO.homeTitle,
    description: PROVISIONAL_SEO.homeDescription,
  });
}

async function HomePageContent() {
  const [bundle, featuredProjectsRes, seoGlobals] = await Promise.all([
    getPortfolioBundle(),
    getFeaturedProjects(4),
    getPublicSeoGlobals(),
  ]);

  if (!bundle.apiAvailable) {
    return <BackendUnavailableBanner section="portfolio home content" />;
  }

  const featuredSkills = bundle.skills.filter((skill) => skill.featured);
  const structuredData = [
    buildPersonJsonLd({
      profile: bundle.profile,
      experiences: bundle.experiences,
      education: bundle.education,
      siteUrl: seoGlobals?.siteUrl,
    }),
    buildWebsiteJsonLd({
      profile: bundle.profile,
      seoGlobals,
      siteUrl: seoGlobals?.siteUrl,
    }),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      {bundle.sectionVisibility.hero ? (
        <HeroSection hero={bundle.hero} profile={bundle.profile} />
      ) : null}

      {bundle.sectionVisibility.about ? (
        <AboutPreviewSection about={bundle.about} />
      ) : null}

      {bundle.sectionVisibility.skills ? (
        <SkillsPreviewSection
          categories={bundle.skillCategories}
          skills={featuredSkills}
        />
      ) : null}

      {bundle.sectionVisibility.projects ? (
        <FeaturedProjectsSection projects={featuredProjectsRes.items} />
      ) : null}

      {bundle.sectionVisibility.experience ? (
        <ExperiencePreviewSection experiences={bundle.experiences} />
      ) : null}

      {bundle.sectionVisibility.education ? (
        <EducationPreviewSection education={bundle.education} />
      ) : null}

      {bundle.sectionVisibility.certifications ? (
        <CertificationsPreviewSection
          certifications={bundle.certifications}
          visible={bundle.sectionVisibility.certifications}
        />
      ) : null}

      {bundle.sectionVisibility.contactCta ? (
        <ContactCtaSection
          contactInfo={bundle.contactInfo}
          socialLinks={bundle.profile.socialLinks}
        />
      ) : null}
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-16 text-sm text-foreground-muted">
          Loading portfolio...
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
