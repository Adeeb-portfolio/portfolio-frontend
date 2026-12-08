import { Suspense } from "react";
import type { Metadata } from "next";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildExperienceListJsonLd } from "@/lib/json-ld";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import { getExperienceList, getProfile } from "@/services/portfolio-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/experience", {
    title: "Experience",
    description:
      "Professional software development experience of Mohammad Adeeb, including Software Developer Trainee at SoftGrid Info Pvt. Ltd., Pune.",
  });
}

async function ExperiencePageContent() {
  const [experiencesRes, profileRes] = await Promise.all([
    getExperienceList(),
    getProfile(),
  ]);
  const experiences = experiencesRes.items;

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      {experiencesRes.ok && experiences.length > 0 ? (
        <JsonLd
          data={buildExperienceListJsonLd({
            experiences,
            profile: profileRes.profile,
          })}
        />
      ) : null}
      <Container className="space-y-12">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Experience" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">Career History</span>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            Professional Experience
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
            Verified software engineering roles and industry training timeline.
            Additional responsibilities and technologies are managed via the Admin CMS.
          </p>
        </header>

        {!experiencesRes.ok ? (
          <BackendUnavailableBanner section="experience history" />
        ) : experiences.length === 0 ? (
          <Card elevated className="p-8 text-sm text-foreground-secondary">
            No experience records are currently published.
          </Card>
        ) : (
          <div className="relative space-y-8 border-l border-champagne/70 pl-6 sm:pl-10">
            {experiences.map((exp) => (
              <section key={exp.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 border-champagne bg-background sm:-left-[47px]"
                />
                <Card elevated className="p-6 sm:p-8 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="editorial-heading text-3xl font-semibold text-foreground">
                          {exp.designation}
                        </h2>
                        {exp.currentlyWorking ? (
                          <Badge variant="champagne">Present</Badge>
                        ) : null}
                        <Badge variant="outline">{exp.employmentType}</Badge>
                      </div>

                      <p className="flex items-center gap-2 text-base font-medium text-navy dark:text-champagne">
                        <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{exp.company}</span>
                      </p>
                    </div>

                    <div className="space-y-1.5 text-left sm:text-right">
                      <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-foreground sm:justify-end">
                        <Calendar className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        <span>
                          {exp.startDate} — {exp.endDate}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-foreground-muted sm:justify-end">
                        <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                        <span>{exp.location}</span>
                      </p>
                    </div>
                  </div>

                  <p className="text-base leading-relaxed text-foreground-secondary">
                    {exp.description}
                  </p>

                  {exp.responsibilities.length > 0 ? (
                    <div className="space-y-2">
                      <h3 className="meta-label text-foreground-muted">
                        Key Responsibilities
                      </h3>
                      <ul className="space-y-2 text-sm text-foreground-secondary">
                        {exp.responsibilities.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {exp.technologies.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {exp.technologies.map((tech) => (
                        <Badge key={tech} variant="default">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </Card>
              </section>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

export default function ExperiencePage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading experience timeline...
        </Container>
      }
    >
      <ExperiencePageContent />
    </Suspense>
  );
}
