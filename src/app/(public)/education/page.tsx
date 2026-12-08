import { Suspense } from "react";
import type { Metadata } from "next";
import { Building2, GraduationCap, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildEducationListJsonLd } from "@/lib/json-ld";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import { getEducationList } from "@/services/portfolio-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/education", {
    title: "Education",
    description:
      "Academic background of Mohammad Adeeb — Bachelor of Computer Applications (BCA) at Swami Ramanand Teerth Marathwada University, Nanded (2023–2026).",
  });
}

async function EducationPageContent() {
  const educationRes = await getEducationList();
  const educationList = educationRes.items;

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      {educationRes.ok && educationList.length > 0 ? (
        <JsonLd data={buildEducationListJsonLd({ educationList })} />
      ) : null}
      <Container className="space-y-12">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Education" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">Academic History</span>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            Education & Academic Foundation
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
            Verified academic qualifications and coursework background,
            manageable dynamically through the Admin CMS.
          </p>
        </header>

        {!educationRes.ok ? (
          <BackendUnavailableBanner section="education records" />
        ) : educationList.length === 0 ? (
          <Card elevated className="p-8 text-sm text-foreground-secondary">
            No education records are currently published.
          </Card>
        ) : (
          <div className="grid gap-6">
          {educationList.map((item) => (
            <Card key={item.id} elevated className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant="champagne">
                      {item.startYear} — {item.endYear}
                    </Badge>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-foreground-muted">
                      <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      <span>{item.location}</span>
                    </span>
                  </div>

                  <h2 className="editorial-heading text-3xl font-semibold text-foreground">
                    {item.degree}
                  </h2>

                  <p className="flex items-center gap-2 text-base font-medium text-navy dark:text-champagne">
                    <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.university}</span>
                  </p>

                  <p className="flex items-center gap-2 text-sm text-foreground-secondary">
                    <Building2 className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                    <span>{item.institution}</span>
                  </p>
                </div>
              </div>

              {item.description ? (
                <p className="text-base leading-relaxed text-foreground-secondary">
                  {item.description}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
        )}
      </Container>
    </div>
  );
}

export default function EducationPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading education records...
        </Container>
      }
    >
      <EducationPageContent />
    </Suspense>
  );
}
