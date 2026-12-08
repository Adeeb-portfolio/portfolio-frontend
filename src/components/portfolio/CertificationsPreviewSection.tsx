import Link from "next/link";
import { ArrowRight, Award, ExternalLink } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import type { CertificationItem } from "@/types/portfolio";

interface CertificationsPreviewSectionProps {
  certifications: CertificationItem[];
  visible?: boolean;
}

export function CertificationsPreviewSection({
  certifications,
  visible = true,
}: CertificationsPreviewSectionProps) {
  if (!visible) {
    return null;
  }

  return (
    <section className="border-b border-border py-16 sm:py-20 lg:py-24">
      <Container className="space-y-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            index="06"
            eyebrow="Credentials"
            title="Certifications"
          />
          <Link
            href="/certifications"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            <span>Certifications Directory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {certifications.length === 0 ? (
          <Card elevated className="p-8 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-gold">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span className="meta-label">Verified Registry Ready</span>
                </div>
                <p className="text-sm leading-relaxed text-foreground-secondary max-w-2xl">
                  No verified certifications have been published yet. Credential records
                  with issuing organizations, issue dates, and verification links can be
                  added dynamically from the Admin CMS.
                </p>
              </div>
              <Link
                href="/certifications"
                className={buttonStyles({ variant: "secondary", size: "sm" })}
              >
                View Registry
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert) => (
              <Card key={cert.id} elevated interactive className="p-6 space-y-3">
                <span className="font-mono text-xs uppercase tracking-widest text-gold">
                  {cert.issueDate}
                </span>
                <h3 className="editorial-heading text-2xl font-semibold text-foreground">
                  {cert.name}
                </h3>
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
    </section>
  );
}
