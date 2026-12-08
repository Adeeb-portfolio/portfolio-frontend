import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { SkillIcon } from "@/components/portfolio/SkillIcon";
import type { SkillCategory, SkillItem } from "@/types/portfolio";

interface SkillsPreviewSectionProps {
  categories: SkillCategory[];
  skills: SkillItem[];
}

export function SkillsPreviewSection({
  categories,
  skills,
}: SkillsPreviewSectionProps) {
  return (
    <section className="border-b border-border py-16 sm:py-20 lg:py-24">
      <Container className="space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeader
            index="02"
            eyebrow="Technical Stack"
            title="Engineering & Intelligence Capabilities"
            description="Selected core capabilities across full-stack web engineering, databases, data science, and AI/ML foundations."
          />
          <Link
            href="/skills"
            className={buttonStyles({ variant: "outline", size: "md" })}
          >
            <span>View All Skills</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const categorySkills = skills.filter(
              (skill) => skill.categorySlug === category.slug
            );
            if (categorySkills.length === 0) {
              return null;
            }
            return (
              <Card key={category.id} elevated interactive className="p-6 space-y-4">
                <div className="border-b border-border pb-3">
                  <h3 className="font-heading text-2xl font-semibold text-foreground">
                    {category.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-foreground-muted">
                    {category.description}
                  </p>
                </div>

                <ul className="space-y-2.5">
                  {categorySkills.map((skill) => (
                    <li
                      key={skill.id}
                      className="flex items-center gap-3 rounded-sm border border-border/70 bg-background/60 px-3 py-2"
                    >
                      <SkillIcon
                        name={skill.iconName}
                        className="h-4 w-4 shrink-0 text-navy dark:text-champagne"
                      />
                      <span className="text-sm font-medium text-foreground">
                        {skill.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
