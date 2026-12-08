import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import type { AboutData } from "@/types/portfolio";

interface AboutPreviewSectionProps {
  about: AboutData;
}

export function AboutPreviewSection({ about }: AboutPreviewSectionProps) {
  if (!about.visible) {
    return null;
  }

  return (
    <section className="border-b border-border bg-surface py-16 sm:py-20 lg:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-5">
            <SectionHeader
              index="01"
              eyebrow={about.eyebrow}
              title={about.heading}
            />
            <div>
              <Link
                href="/about"
                className={buttonStyles({ variant: "outline", size: "md" })}
              >
                <span>Read Complete Biography</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-4 text-base leading-relaxed text-foreground-secondary">
              {about.biography.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Card elevated className="p-5 space-y-2.5">
                <span className="meta-label text-gold">Career Objective</span>
                <p className="text-sm leading-relaxed text-foreground-secondary">
                  {about.careerObjective}
                </p>
              </Card>

              <Card elevated className="p-5 space-y-2.5">
                <span className="meta-label text-gold">Core Interests</span>
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {about.technicalInterests.map((interest) => (
                    <Badge key={interest} variant="default">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
