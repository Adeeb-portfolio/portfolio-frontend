import Link from "next/link";
import { BrandLogoMark } from "@/components/common/BrandLogoMark";
import { Container } from "@/components/ui/Container";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { SocialLinksRow } from "@/components/layout/SocialLinksRow";
import type { FooterConfig, ProfileData } from "@/types/portfolio";

interface PublicFooterProps {
  profile: ProfileData;
  footer: FooterConfig;
}

export function PublicFooter({ profile, footer }: PublicFooterProps) {
  const currentYear = 2026;

  return (
    <footer className="border-t border-border bg-background-secondary">
      <Container className="py-12 lg:py-16 space-y-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 text-foreground"
            >
              <BrandLogoMark
                alt={`${profile.fullName} brand portrait logo`}
                sizeClassName="h-9 w-9 sm:h-10 sm:w-10"
                sizes="40px"
              />
              <span className="font-heading text-2xl font-semibold tracking-tight">
                {profile.fullName}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-foreground-secondary">
              {profile.designation}
            </p>
            <p className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
              {profile.location}
            </p>
          </div>

          <div className="space-y-4 md:col-span-4">
            <h2 className="meta-label text-foreground-muted">Navigation</h2>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {footer.quickLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="text-foreground-secondary transition-colors hover:text-navy dark:hover:text-champagne"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 md:col-span-3">
            <h2 className="meta-label text-foreground-muted">Connect</h2>
            <SocialLinksRow links={profile.socialLinks} variant="compact" />
            <p className="text-xs text-foreground-muted">{footer.tagline}</p>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-xs uppercase tracking-wider text-foreground-muted">
            © {currentYear} {footer.copyrightName}. All rights reserved.
          </p>
          {footer.showBackToTop ? <BackToTopButton /> : null}
        </div>
      </Container>
    </footer>
  );
}
