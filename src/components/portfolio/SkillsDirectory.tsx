"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { SkillIcon } from "@/components/portfolio/SkillIcon";
import type { SkillCategory, SkillItem } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface SkillsDirectoryProps {
  categories: SkillCategory[];
  skills: SkillItem[];
}

export function SkillsDirectory({ categories, skills }: SkillsDirectoryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const featuredSkills = useMemo(
    () => skills.filter((skill) => skill.featured),
    [skills]
  );

  const visibleCategories = useMemo(() => {
    if (selectedCategory === "all") {
      return categories;
    }
    return categories.filter((cat) => cat.slug === selectedCategory);
  }, [categories, selectedCategory]);

  return (
    <div className="space-y-14">
      {featuredSkills.length > 0 ? (
        <section aria-labelledby="featured-skills-heading" className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <h2
              id="featured-skills-heading"
              className="meta-label text-foreground-secondary"
            >
              Featured Capabilities
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredSkills.map((skill) => (
              <Card key={skill.id} elevated interactive className="p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <SkillIcon
                    name={skill.iconName}
                    className="h-5 w-5 text-navy dark:text-champagne"
                  />
                  <Badge variant="champagne">Featured</Badge>
                </div>
                <h3 className="font-heading text-xl font-semibold text-foreground">
                  {skill.name}
                </h3>
                {skill.description ? (
                  <p className="text-xs leading-relaxed text-foreground-secondary">
                    {skill.description}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="skills-directory-heading" className="space-y-8">
        <div className="flex flex-col gap-4 border-b border-border pb-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2
              id="skills-directory-heading"
              className="editorial-heading text-3xl font-semibold text-foreground"
            >
              Skills by Category
            </h2>
            <span className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
              {skills.length} Total Skills
            </span>
          </div>

          <div
            role="group"
            aria-label="Filter skills by category"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-sm border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
                selectedCategory === "all"
                  ? "border-navy bg-navy text-on-navy"
                  : "border-border bg-surface text-foreground-secondary hover:border-champagne hover:text-foreground"
              )}
            >
              All Categories
            </button>
            {categories.map((category) => {
              const active = selectedCategory === category.slug;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(category.slug)}
                  className={cn(
                    "rounded-sm border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
                    active
                      ? "border-navy bg-navy text-on-navy"
                      : "border-border bg-surface text-foreground-secondary hover:border-champagne hover:text-foreground"
                  )}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-10">
          {visibleCategories.map((category) => {
            const items = skills.filter(
              (skill) => skill.categorySlug === category.slug
            );
            return (
              <div key={category.id} className="space-y-4">
                <div className="space-y-1">
                  <h3 className="editorial-heading text-2xl font-semibold text-foreground">
                    {category.name}
                  </h3>
                  <p className="text-sm text-foreground-secondary">
                    {category.description}
                  </p>
                </div>

                {items.length === 0 ? (
                  <Card className="p-6 text-sm text-foreground-muted">
                    No skills assigned to this category yet.
                  </Card>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((skill) => (
                      <Card key={skill.id} elevated className="p-5 space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border bg-background-secondary">
                            <SkillIcon
                              name={skill.iconName}
                              className="h-4 w-4 text-navy dark:text-champagne"
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-base font-semibold text-foreground truncate">
                              {skill.name}
                            </h4>
                            {skill.proficiency ? (
                              <p className="font-mono text-[11px] uppercase tracking-wider text-gold">
                                {skill.proficiency}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        {skill.description ? (
                          <p className="text-xs leading-relaxed text-foreground-secondary pt-1">
                            {skill.description}
                          </p>
                        ) : null}
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
