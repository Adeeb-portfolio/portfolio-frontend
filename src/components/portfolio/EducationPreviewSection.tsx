import Link from "next/link";
import { ArrowRight, GraduationCap, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import type { EducationItem } from "@/types/portfolio";

interface EducationPreviewSectionProps {
  education: EducationItem[];
}

export function EducationPreviewSection({
  education,
}: EducationPreviewSectionProps) {
  if (education.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            index="05"
            eyebrow="Academic Foundation"
            title="Education"
          />
          <Link
            href="/education"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            <span>View Education Details</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6">
          {education.map((item) => (
            <Card key={item.id} elevated className="p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-gold">
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    <span className="font-mono text-xs uppercase tracking-widest">
                      {item.startYear} — {item.endYear}
                    </span>
                  </div>
                  <h3 className="editorial-heading text-2xl font-semibold text-foreground sm:text-3xl">
                    {item.degree}
                  </h3>
                  <p className="text-base font-medium text-navy dark:text-champagne">
                    {item.university}
                  </p>
                  <p className="text-sm text-foreground-secondary">
                    {item.institution}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-foreground-muted">
                  <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>{item.location}</span>
                </div>
              </div>

              {item.description ? (
                <p className="text-sm leading-relaxed text-foreground-secondary">
                  {item.description}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
