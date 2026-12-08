import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Award, ExternalLink, ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import { getCertificationsList } from "@/services/portfolio-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/certifications", {
    title: "Certifications",
    description:
      "Verified certifications and professional credentials earned by Mohammad Adeeb.",
  });
}

async function CertificationsPageContent() {
  const certsRes = await getCertificationsList();
  const certifications = certsRes.items;

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      <Container className="space-y-12">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Certifications" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">Credentials</span>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            Certifications Gallery
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
            Only verified certifications with authentic issuing organizations and
            credential links are displayed here.
          </p>
        </header>

        {!certsRes.ok ? (
          <BackendUnavailableBanner section="certifications gallery" />
        ) : certifications.length === 0 ? (
          <Card elevated className="p-8 sm:p-12 space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-champagne bg-background-secondary">
                <Award className="h-5 w-5 text-gold" aria-hidden="true" />
              </div>
              <div>
                <Badge variant="outline">Empty Registry</Badge>
                <h2 className="mt-1 editorial-heading text-2xl font-semibold text-foreground">
                  No Verified Certifications Published Yet
                </h2>
              </div>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-foreground-secondary">
              Placeholder or fabricated certificates are intentionally excluded.
              Once certifications are uploaded and verified via the Admin CMS, they
              will appear here automatically with credential IDs and verification URLs.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/skills"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                <span>Explore Technical Skills</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/projects"
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                <span>Browse Projects</span>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert) => (
              <Card key={cert.id} elevated interactive className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="champagne">{cert.issueDate}</Badge>
                  {cert.credentialId ? (
                    <span className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
                      ID: {cert.credentialId}
                    </span>
                  ) : null}
                </div>

                <h2 className="editorial-heading text-2xl font-semibold text-foreground">
                  {cert.name}
                </h2>

                <p className="text-sm text-foreground-secondary">
                  {cert.issuingOrganization}
                </p>

                {cert.verificationUrl ? (
                  <a
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 pt-2 font-mono text-xs uppercase tracking-wider text-navy dark:text-champagne hover:underline"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </Card>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

export default function CertificationsPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading certifications...
        </Container>
      }
    >
      <CertificationsPageContent />
    </Suspense>
  );
}
