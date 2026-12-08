import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { SocialLinksRow } from "@/components/layout/SocialLinksRow";
import { ArchitecturalReveal } from "@/components/portfolio/ArchitecturalReveal";
import type { HeroData, ProfileData } from "@/types/portfolio";

interface HeroSectionProps {
  hero: HeroData;
  profile: ProfileData;
}

export function HeroSection({ hero, profile }: HeroSectionProps) {
  if (!hero.visible) {
    return null;
  }

  return (
    <section className="architectural-grid border-b border-border py-16 sm:py-20 lg:py-28">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <ArchitecturalReveal immediate className="space-y-7 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="h-px w-8 bg-champagne" aria-hidden="true" />
              <span className="meta-label text-gold">{hero.introLabel}</span>
              <Badge variant="outline">{profile.availabilityStatus}</Badge>
            </div>

            <div className="space-y-4">
              <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl xl:text-[4.25rem]">
                {hero.heading}
              </h1>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-navy dark:text-champagne sm:text-sm">
                {hero.designation}
              </p>
            </div>

            <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary sm:text-lg">
              {hero.supportingText}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={hero.primaryCtaHref}
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
                <span>{hero.primaryCtaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href={hero.secondaryCtaHref}
                className={buttonStyles({ variant: "outline", size: "lg" })}
              >
                <span>{hero.secondaryCtaLabel}</span>
              </Link>

              {hero.showResumeButton ? (
                profile.resumeUrl ? (
                  <a
                    href={profile.resumeUrl}
                    download
                    className={buttonStyles({ variant: "secondary", size: "lg" })}
                  >
                    <Download className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>{profile.resumeLabel}</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    title="Resume PDF configurable via Admin CMS"
                    className={buttonStyles({ variant: "secondary", size: "lg" })}
                  >
                    <Download className="h-4 w-4 text-gold" aria-hidden="true" />
                    <span>{profile.resumeLabel}</span>
                  </Link>
                )
              ) : null}
            </div>

            <div className="pt-2">
              <SocialLinksRow links={profile.socialLinks} variant="labeled" />
            </div>
          </ArchitecturalReveal>

          <ArchitecturalReveal immediate delay={0.12} className="lg:col-span-5">
            <div className="relative mx-auto max-w-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 -top-3 h-full w-full rounded-sm border border-champagne/60"
              />
              <div className="relative overflow-hidden rounded-sm border border-border bg-surface-elevated p-3">
                <div className="relative aspect-[5/6] w-full overflow-hidden rounded-sm border border-border bg-background-secondary">
                  {profile.profileImage.url ? (
                    <Image
                      src={profile.profileImage.url}
                      alt={profile.profileImage.alt}
                      fill
                      preload
                      unoptimized={
                        profile.profileImage.url.endsWith(".svg") ||
                        profile.profileImage.url.includes("localhost") ||
                        profile.profileImage.url.includes("127.0.0.1")
                      }
                      sizes="(max-width: 768px) 100vw, 420px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-navy-deep px-6 text-center text-champagne">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
                        {profile.wordmark}
                      </span>
                      <span className="mt-2 font-serif text-xl text-cream">
                        {profile.fullName}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex items-center gap-2 text-xs text-foreground-secondary">
                    <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    <span>{profile.location}</span>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-foreground-muted">
                    {profile.profileImage.isPlaceholder
                      ? "CMS Image Slot"
                      : profile.fullName}
                  </span>
                </div>
              </div>
            </div>
          </ArchitecturalReveal>
        </div>
      </Container>
    </section>
  );
}
