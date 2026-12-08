import Link from "next/link";
import { ArrowRight, Briefcase, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import type { ExperienceItem } from "@/types/portfolio";

interface ExperiencePreviewSectionProps {
  experiences: ExperienceItem[];
}

export function ExperiencePreviewSection({
  experiences,
}: ExperiencePreviewSectionProps) {
  if (experiences.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-border py-16 sm:py-20 lg:py-24">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            index="04"
            eyebrow="Professional Experience"
            title="Career Timeline"
          />
          <Link
            href="/experience"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            <span>Full Experience</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="relative space-y-6 border-l border-champagne/70 pl-6 sm:pl-8">
          {experiences.map((item) => (
            <div key={item.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-6 h-3 w-3 rounded-full border-2 border-champagne bg-background sm:-left-[39px]"
              />
              <Card elevated className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="editorial-heading text-2xl font-semibold text-foreground sm:text-3xl">
                        {item.designation}
                      </h3>
                      {item.currentlyWorking ? (
                        <Badge variant="champagne">Current Role</Badge>
                      ) : null}
                    </div>
                    <p className="flex items-center gap-2 text-base font-medium text-navy dark:text-champagne">
                      <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.company}</span>
                    </p>
                  </div>

                  <div className="space-y-1 text-left sm:text-right">
                    <p className="font-mono text-xs uppercase tracking-wider text-foreground">
                      {item.startDate} — {item.endDate}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-foreground-muted sm:justify-end">
                      <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                      <span>{item.location}</span>
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-foreground-secondary">
                  {item.description}
                </p>
              </Card>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
