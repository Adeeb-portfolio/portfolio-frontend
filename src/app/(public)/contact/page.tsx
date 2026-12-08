import { Suspense } from "react";
import type { Metadata } from "next";
import { Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { ContactForm } from "@/components/forms/ContactForm";
import { SocialLinksRow } from "@/components/layout/SocialLinksRow";
import { resolvePublicPageMetadata } from "@/services/seo-service";
import { getContactInfo, getProfile } from "@/services/portfolio-service";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePublicPageMetadata("/contact", {
    title: "Contact",
    description:
      "Connect with Mohammad Adeeb regarding full-stack engineering, software collaborations, or AI/Data Science discussions.",
  });
}

async function ContactPageContent() {
  const [contactInfo, profileRes] = await Promise.all([
    getContactInfo(),
    getProfile(),
  ]);
  const profile = profileRes.profile;

  return (
    <div className="py-12 sm:py-16 lg:py-20">
      <Container className="space-y-12">
        <header className="space-y-4 border-b border-border pb-10">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
          />
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-champagne" aria-hidden="true" />
            <span className="meta-label text-gold">{contactInfo.eyebrow}</span>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
            {contactInfo.heading}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-foreground-secondary">
            {contactInfo.description}
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <Card elevated className="p-6 space-y-5">
              <div className="space-y-1">
                <span className="meta-label text-gold">Direct Channels</span>
                <h2 className="editorial-heading text-2xl font-semibold text-foreground">
                  Connect Directly
                </h2>
              </div>

              <div className="space-y-3 border-t border-border pt-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
                      Location
                    </p>
                    <p className="text-foreground">{contactInfo.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
                      Email
                    </p>
                    <a
                      href={`mailto:${contactInfo.emailPlaceholder}`}
                      className="text-navy dark:text-champagne hover:underline"
                    >
                      {contactInfo.emailPlaceholder}
                    </a>
                  </div>
                </div>

                {contactInfo.phone ? (
                  <div className="flex items-start gap-3">
                    <Phone
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
                        Phone
                      </p>
                      <a
                        href={`tel:${contactInfo.phone.replace(/[^\d+]/g, "")}`}
                        className="text-navy dark:text-champagne hover:underline"
                      >
                        {contactInfo.phone}
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-border pt-4">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
                  Social Profiles
                </p>
                <SocialLinksRow links={profile.socialLinks} variant="labeled" />
              </div>
            </Card>

            <Card className="p-5 space-y-2 border-champagne/50">
              <div className="flex items-center gap-2 text-gold">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span className="meta-label">CMS Delivery Notice</span>
              </div>
              <p className="text-xs leading-relaxed text-foreground-secondary">
                {contactInfo.responseNote}
              </p>
            </Card>
          </aside>
        </div>
      </Container>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <Container className="py-16 text-sm text-foreground-muted">
          Loading contact page...
        </Container>
      }
    >
      <ContactPageContent />
    </Suspense>
  );
}
