"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import type { ProjectItem } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface ProjectsDirectoryProps {
  projects: ProjectItem[];
  categories: string[];
}

export function ProjectsDirectory({
  projects,
  categories,
}: ProjectsDirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return projects.filter((project) => {
      if (selectedCategory !== "all" && project.category !== selectedCategory) {
        return false;
      }
      if (featuredOnly && !project.featured) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        project.title,
        project.shortDescription,
        project.category,
        ...project.technologies,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [projects, searchQuery, selectedCategory, featuredOnly]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setFeaturedOnly(false);
  };

  return (
    <div className="space-y-10">
      <Card elevated className="p-5 sm:p-6 space-y-5">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="relative md:col-span-7">
            <label
              htmlFor="project-search"
              className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-foreground-secondary"
            >
              Search Projects
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted"
                aria-hidden="true"
              />
              <Input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title, technology, or category..."
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-5 md:justify-end">
            <button
              type="button"
              onClick={() => setFeaturedOnly((prev) => !prev)}
              aria-pressed={featuredOnly}
              className={cn(
                "rounded-sm border px-3.5 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
                featuredOnly
                  ? "border-champagne bg-champagne text-navy-deep font-semibold"
                  : "border-border bg-surface text-foreground-secondary hover:border-champagne"
              )}
            >
              Featured Only
            </button>

            <span className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
              {filteredProjects.length} / {projects.length} Shown
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap gap-2 border-t border-border pt-4"
        >
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            aria-pressed={selectedCategory === "all"}
            className={cn(
              "rounded-sm border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
              selectedCategory === "all"
                ? "border-navy bg-navy text-on-navy"
                : "border-border bg-background text-foreground-secondary hover:border-champagne"
            )}
          >
            All Categories
          </button>

          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={cn(
                  "rounded-sm border px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
                  active
                    ? "border-navy bg-navy text-on-navy"
                    : "border-border bg-background text-foreground-secondary hover:border-champagne"
                )}
              >
                {category}
              </button>
            );
          })}
        </div>
      </Card>

      {filteredProjects.length === 0 ? (
        <Card elevated className="p-10 text-center space-y-4">
          <p className="editorial-heading text-2xl font-semibold text-foreground">
            No matching projects found
          </p>
          <p className="text-sm text-foreground-secondary">
            Try adjusting your search query or category filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-4 py-2 font-mono text-xs uppercase tracking-wider text-foreground hover:border-champagne cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
