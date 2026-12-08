import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, MapPin } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { BackendUnavailableBanner } from "@/components/portfolio/BackendUnavailableBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPersonJsonLd, buildProfilePageJsonLd } from "@/lib/json-ld";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import {
  getAbout,
  getEducationList,
  getExperienceList,
  getProfile,
} from "@/services/portfolio-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/about", {
    title: "About",
    description:
      "Learn about Mohammad Adeeb — Full Stack Developer, BCA student at SRTMUN Nanded, and Software Developer Trainee at SoftGrid Info Pvt. Ltd., Pune.",
    ogType: "profile",
  });
}

async function AboutPageContent() {
  const [profileRes, aboutRes, expRes, eduRes] = await Promise.all([
    getProfile(),
    getAbout(),
    getExperienceList(),
    getEducationList(),
  ]);

  if (!profileRes.ok || !aboutRes.ok || !aboutRes.about) {
    return <BackendUnavailableBanner section="about profile details" />;
  }

  const profile = profileRes.profile;
  const about = aboutRes.about;
  const experiences = expRes.items;
  const education = eduRes.items;

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      <JsonLd
        data={[
          buildPersonJsonLd({ profile, experiences, education }),
          buildProfilePageJsonLd({ profile, about, pagePath: "/about" }),
        ]}
      />
      <Container className="space-y-14">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "About" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">{about.eyebrow}</span>
          </div>
          <h1 className="editorial-heading max-w-4xl text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            {about.heading}
          </h1>
          <p className="font-mono text-xs uppercase tracking-widest text-foreground-secondary">
            {profile.fullName} · {profile.designation}
          </p>
        </header>

        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 lg:col-span-7">
            <section aria-labelledby="bio-heading" className="space-y-4">
              <h2
                id="bio-heading"
                className="editorial-heading text-3xl font-semibold text-foreground"
              >
                Professional Biography
              </h2>
              <div className="space-y-4 text-base leading-relaxed text-foreground-secondary">
                {about.biography.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </section>

            <div className="grid gap-6 sm:grid-cols-2">
              <Card elevated className="p-6 space-y-2.5">
                <span className="meta-label text-gold">Career Objective</span>
                <p className="text-sm leading-relaxed text-foreground-secondary">
                  {about.careerObjective}
                </p>
              </Card>

              <Card elevated className="p-6 space-y-2.5">
                <span className="meta-label text-gold">
                  Development Philosophy
                </span>
                <p className="text-sm leading-relaxed text-foreground-secondary">
                  {about.developmentPhilosophy}
                </p>
              </Card>
            </div>

            <section aria-labelledby="interests-heading" className="space-y-5">
              <h2
                id="interests-heading"
                className="editorial-heading text-3xl font-semibold text-foreground"
              >
                Technical & Personal Interests
              </h2>

              <div className="grid gap-6 sm:grid-cols-2">
                <Card className="p-6 space-y-3">
                  <h3 className="meta-label text-foreground-muted">
                    Technical Focus
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {about.technicalInterests.map((item) => (
                      <Badge key={item} variant="champagne">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </Card>

                <Card className="p-6 space-y-3">
                  <h3 className="meta-label text-foreground-muted">
                    Engineering Interests
                  </h3>
                  <ul className="space-y-2 text-sm text-foreground-secondary">
                    {about.personalInterests.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-champagne"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
            </section>

            <section aria-labelledby="background-heading" className="space-y-4">
              <h2
                id="background-heading"
                className="editorial-heading text-3xl font-semibold text-foreground"
              >
                Professional & Academic Background
              </h2>
              <Card elevated className="p-6 space-y-4">
                <p className="text-sm leading-relaxed text-foreground-secondary">
                  {about.backgroundSummary}
                </p>
                <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                  {experiences[0] ? (
                    <div>
                      <p className="meta-label text-gold">Current Role</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {experiences[0].designation}
                      </p>
                      <p className="text-xs text-foreground-secondary">
                        {experiences[0].company} ({experiences[0].startDate} –{" "}
                        {experiences[0].endDate})
                      </p>
                    </div>
                  ) : null}
                  {education[0] ? (
                    <div>
                      <p className="meta-label text-gold">Education</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {education[0].degree}
                      </p>
                      <p className="text-xs text-foreground-secondary">
                        {education[0].university} ({education[0].startYear}–
                        {education[0].endYear})
                      </p>
                    </div>
                  ) : null}
                </div>
              </Card>
            </section>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <Card elevated className="p-4 space-y-4">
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
                    sizes="(max-width: 1024px) 100vw, 420px"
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

              <div className="space-y-3 px-1 pb-1">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-2xl font-semibold text-foreground">
                    {profile.fullName}
                  </span>
                  <Compass className="h-4 w-4 text-gold" aria-hidden="true" />
                </div>
                <p className="flex items-center gap-2 text-xs text-foreground-secondary">
                  <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>{profile.location}</span>
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/projects"
                    className={buttonStyles({ variant: "primary", size: "sm" })}
                  >
                    <span>View Projects</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/contact"
                    className={buttonStyles({ variant: "outline", size: "sm" })}
                  >
                    <span>Contact</span>
                  </Link>
                </div>
              </div>
            </Card>
          </aside>
        </div>
      </Container>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading biography...
        </Container>
      }
    >
      <AboutPageContent />
    </Suspense>
  );
}
