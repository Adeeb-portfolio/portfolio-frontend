import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { buttonStyles } from "@/components/ui/Button";
import { SocialLinksRow } from "@/components/layout/SocialLinksRow";
import type { ContactInfoData, SocialLink } from "@/types/portfolio";

interface ContactCtaSectionProps {
  contactInfo: ContactInfoData;
  socialLinks: SocialLink[];
}

export function ContactCtaSection({
  contactInfo,
  socialLinks,
}: ContactCtaSectionProps) {
  return (
    <section className="bg-navy-deep py-16 text-on-navy sm:py-20 lg:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-champagne" aria-hidden="true" />
              <span className="meta-label text-champagne">
                {contactInfo.eyebrow}
              </span>
            </div>

            <h2 className="editorial-heading text-4xl font-semibold text-on-navy sm:text-5xl">
              {contactInfo.heading}
            </h2>

            <p className="max-w-2xl text-base leading-relaxed text-on-navy/80">
              {contactInfo.description}
            </p>
          </div>

          <div className="space-y-5 lg:col-span-4 lg:justify-self-end">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className={buttonStyles({ variant: "gold", size: "lg" })}
              >
                <span>Start a Conversation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href={`mailto:${contactInfo.emailPlaceholder}`}
                className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-5 py-3.5 text-sm font-medium text-on-navy transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                <Mail className="h-4 w-4 text-champagne" aria-hidden="true" />
                <span>{contactInfo.emailPlaceholder}</span>
              </a>
            </div>

            <SocialLinksRow links={socialLinks} variant="compact" />
          </div>
        </div>
      </Container>
    </section>
  );
}
