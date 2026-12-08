import { Globe, Mail, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/common/BrandIcons";
import type { SocialLink } from "@/types/portfolio";
import { cn } from "@/lib/utils";

interface SocialLinksRowProps {
  links: SocialLink[];
  variant?: "compact" | "labeled";
  className?: string;
}

function getPlatformIcon(platform: SocialLink["platform"]) {
  switch (platform) {
    case "github":
      return GithubIcon;
    case "linkedin":
      return LinkedinIcon;
    case "email":
      return Mail;
    default:
      return Globe;
  }
}

export function SocialLinksRow({
  links,
  variant = "labeled",
  className,
}: SocialLinksRowProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {links.map((item) => {
        const Icon = getPlatformIcon(item.platform);
        const isMail = item.url.startsWith("mailto:");
        return (
          <a
            key={item.id}
            href={item.url}
            target={isMail ? undefined : "_blank"}
            rel={isMail ? undefined : "noopener noreferrer"}
            aria-label={item.label}
            className={cn(
              "inline-flex items-center gap-2 rounded-sm border border-border bg-surface text-foreground-secondary transition-colors hover:border-champagne hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
              variant === "compact" ? "p-2.5" : "px-3.5 py-2 text-xs font-mono uppercase tracking-wider"
            )}
          >
            <Icon className="h-4 w-4 text-navy dark:text-champagne" aria-hidden="true" />
            {variant === "labeled" ? (
              <>
                <span>{item.label}</span>
                {!isMail ? (
                  <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                ) : null}
              </>
            ) : null}
          </a>
        );
      })}
    </div>
  );
}
