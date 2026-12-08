import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/common/BrandIcons";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { ProjectItem } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: ProjectItem;
  featuredLayout?: boolean;
}

export function ProjectCard({
  project,
  featuredLayout = false,
}: ProjectCardProps) {
  return (
    <Card
      elevated
      interactive
      className={cn(
        "group flex flex-col overflow-hidden",
        featuredLayout && "lg:grid lg:grid-cols-12"
      )}
    >
      <Link
        href={`/projects/${project.slug}`}
        className={cn(
          "relative block overflow-hidden border-b border-border bg-navy-deep",
          featuredLayout
            ? "aspect-[16/10] lg:col-span-6 lg:aspect-auto lg:min-h-[280px] lg:border-b-0 lg:border-r"
            : "aspect-[16/10]"
        )}
      >
        {project.coverImage.url ? (
          <Image
            src={project.coverImage.url}
            alt={project.coverImage.alt}
            fill
            unoptimized={
              project.coverImage.url.endsWith(".svg") ||
              project.coverImage.url.includes("localhost") ||
              project.coverImage.url.includes("127.0.0.1")
            }
            sizes={
              featuredLayout
                ? "(max-width: 1024px) 100vw, 50vw"
                : "(max-width: 768px) 100vw, 33vw"
            }
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-champagne">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
              {project.category}
            </span>
            <span className="mt-2 font-serif text-xl text-cream">
              {project.title}
            </span>
          </div>
        )}
      </Link>

      <div
        className={cn(
          "flex flex-1 flex-col justify-between p-6 space-y-5",
          featuredLayout && "lg:col-span-6 lg:p-8"
        )}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="champagne">{project.category}</Badge>
              {project.underDevelopment ? (
                <Badge variant="outline">Under Development</Badge>
              ) : null}
            </div>
            {project.isSampleData ? (
              <span className="font-mono text-[10px] uppercase tracking-widest text-foreground-muted">
                Sample Record
              </span>
            ) : null}
          </div>

          <h3 className="editorial-heading text-2xl font-semibold text-foreground sm:text-3xl">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors hover:text-navy dark:hover:text-champagne"
            >
              {project.title}
            </Link>
          </h3>

          <p className="text-sm leading-relaxed text-foreground-secondary">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.technologies.map((tech) => (
              <Badge key={tech} variant="default">
                {tech}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-navy dark:text-champagne hover:underline"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-3">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-foreground-secondary hover:text-foreground"
              >
                <GithubIcon className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            ) : null}
            {project.liveDemoUrl ? (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-foreground-secondary hover:text-foreground"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
