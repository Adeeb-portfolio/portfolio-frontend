import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, Layers } from "lucide-react";
import { GithubIcon } from "@/components/common/BrandIcons";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildProjectJsonLd } from "@/lib/json-ld";
import { buildPublicMetadata } from "@/lib/seo";
import { getPublicSeoGlobals } from "@/services/seo-service";
import { getProfile } from "@/services/portfolio-service";
import {
  getAllPublishedProjectSlugs,
  getProjectBySlug,
  getRelatedProjects,
} from "@/services/project-service";

export async function generateStaticParams() {
  const slugs = await getAllPublishedProjectSlugs();
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ project }, seoGlobals] = await Promise.all([
    getProjectBySlug(slug),
    getPublicSeoGlobals(),
  ]);

  if (!project) {
    return buildPublicMetadata({
      title: "Project Not Found",
      description: "The requested project record could not be located.",
      path: `/projects/${slug}`,
      index: false,
      follow: false,
    });
  }

  const allowIndex = seoGlobals?.indexingEnabled ?? true;

  return buildPublicMetadata({
    title: project.title,
    description: project.shortDescription,
    path: `/projects/${project.slug}`,
    image: project.coverImage.url || seoGlobals?.openGraphImage?.url,
    keywords: Array.from(
      new Set([
        ...(project.technologies || []),
        project.category,
        ...(seoGlobals?.keywords || []),
      ])
    ).filter(Boolean),
    twitterCard: seoGlobals?.twitterCardType,
    ogType: "article",
    index: allowIndex,
    follow: allowIndex,
  });
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ ok, project }, profileRes] = await Promise.all([
    getProjectBySlug(slug),
    getProfile(),
  ]);

  if (!ok) {
    return <BackendUnavailableBanner section="project details" />;
  }

  if (!project) {
    notFound();
  }

  const relatedProjects = await getRelatedProjects(
    project.slug,
    project.category,
    2
  );

  return (
    <article className="py-12 sm:py-16 lg:py-20">
      <JsonLd
        data={buildProjectJsonLd({
          project,
          profile: profileRes.profile,
        })}
      />
      <Container className="space-y-14">
        <header className="space-y-5 border-b border-border pb-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Projects", href: "/projects" },
              { label: project.title },
            ]}
          />

          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="champagne">{project.category}</Badge>
            {project.featured ? <Badge variant="navy">Featured</Badge> : null}
            {project.underDevelopment ? (
              <Badge variant="outline">Under Development</Badge>
            ) : null}
            {project.isSampleData ? (
              <Badge variant="outline">Sample CMS Record</Badge>
            ) : null}
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-foreground-muted">
              <Calendar className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>{project.createdAt}</span>
            </span>
          </div>

          <h1 className="editorial-heading max-w-4xl text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>

          <p className="max-w-3xl text-lg leading-relaxed text-foreground-secondary">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "primary", size: "md" })}
              >
                <GithubIcon className="h-4 w-4" />
                <span>GitHub Repository</span>
              </a>
            ) : null}

            {project.liveDemoUrl ? (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "gold", size: "md" })}
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            ) : null}

            <Link
              href="/projects"
              className={buttonStyles({ variant: "outline", size: "md" })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Projects</span>
            </Link>
          </div>
        </header>

        <div className="overflow-hidden rounded-sm border border-border bg-navy-deep">
          <div className="relative aspect-[16/9] w-full">
            {project.coverImage.url ? (
              <Image
                src={project.coverImage.url}
                alt={project.coverImage.alt}
                fill
                preload
                unoptimized={
                  project.coverImage.url.endsWith(".svg") ||
                  project.coverImage.url.includes("localhost") ||
                  project.coverImage.url.includes("127.0.0.1")
                }
                sizes="(max-width: 1280px) 100vw, 1180px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center text-champagne">
                <span className="font-mono text-xs uppercase tracking-[0.2em]">
                  {project.category}
                </span>
                <span className="mt-2 font-serif text-3xl text-cream">
                  {project.title}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-10 lg:col-span-8">
            <section aria-labelledby="project-overview-heading" className="space-y-4">
              <h2
                id="project-overview-heading"
                className="editorial-heading text-3xl font-semibold text-foreground"
              >
                Project Overview & Details
              </h2>
              <p className="text-base leading-relaxed text-foreground-secondary">
                {project.detailedDescription}
              </p>
            </section>

            <section aria-labelledby="project-features-heading" className="space-y-4">
              <h2
                id="project-features-heading"
                className="editorial-heading text-3xl font-semibold text-foreground"
              >
                Key Features
              </h2>
              {project.features.length > 0 ? (
                <ul className="space-y-2.5">
                  {project.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 rounded-sm border border-border bg-surface p-4 text-sm text-foreground-secondary"
                    >
                      <span className="font-mono text-xs text-gold">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Card className="p-6 text-sm text-foreground-secondary">
                  Detailed feature highlights have not been added for this sample
                  record yet. Verified feature lists will be managed from the Admin CMS.
                </Card>
              )}
            </section>

            <section aria-labelledby="project-gallery-heading" className="space-y-4">
              <h2
                id="project-gallery-heading"
                className="editorial-heading text-3xl font-semibold text-foreground"
              >
                Screenshots Gallery
              </h2>
              {project.screenshots.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.screenshots.map((shot, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-[16/10] overflow-hidden rounded-sm border border-border bg-surface"
                    >
                      <Image
                        src={shot.url}
                        alt={shot.alt}
                        fill
                        unoptimized={
                          shot.url.endsWith(".svg") ||
                          shot.url.includes("localhost") ||
                          shot.url.includes("127.0.0.1")
                        }
                        sizes="(max-width: 768px) 100vw, 45vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <Card className="p-6 text-sm text-foreground-secondary">
                  Additional screenshots can be uploaded and ordered in the Admin CMS
                  Project Management module.
                </Card>
              )}
            </section>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <Card elevated className="p-6 space-y-5">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <Layers className="h-4 w-4 text-gold" aria-hidden="true" />
                <h2 className="meta-label text-foreground-secondary">
                  Technology Stack
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <Badge key={tech} variant="default">
                    {tech}
                  </Badge>
                ))}
              </div>

              <div className="space-y-2 border-t border-border pt-4 text-xs text-foreground-muted">
                <p>
                  <strong className="font-mono uppercase tracking-wider text-foreground-secondary">
                    Slug:
                  </strong>{" "}
                  <code className="font-mono">/projects/{project.slug}</code>
                </p>
                <p>
                  <strong className="font-mono uppercase tracking-wider text-foreground-secondary">
                    Links:
                  </strong>{" "}
                  {!project.githubUrl && !project.liveDemoUrl
                    ? "GitHub and live demo URLs are configurable via Admin CMS."
                    : "Verified external links shown above."}
                </p>
              </div>
            </Card>
          </aside>
        </div>

        {relatedProjects.length > 0 ? (
          <section
            aria-labelledby="related-projects-heading"
            className="space-y-8 border-t border-border pt-12"
          >
            <h2
              id="related-projects-heading"
              className="editorial-heading text-3xl font-semibold text-foreground"
            >
              Related Projects
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {relatedProjects.map((related) => (
                <ProjectCard key={related.id} project={related} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </article>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading project details...
        </Container>
      }
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
