import { AlertTriangle } from "lucide-react";
import { Container } from "@/components/ui/Container";

interface BackendUnavailableBannerProps {
  section?: string;
}

/**
 * Displayed when the public Express API cannot be reached so visitors see an
 * honest status notice instead of fabricated placeholder portfolio entries.
 */
export function BackendUnavailableBanner({
  section = "portfolio content",
}: BackendUnavailableBannerProps) {
  return (
    <Container className="py-12">
      <div
        role="status"
        className="flex items-start gap-3 rounded-sm border border-warning/40 bg-warning/10 p-5 text-sm text-foreground"
      >
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-warning"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="font-medium text-foreground">
            Live {section} is temporarily unavailable
          </p>
          <p className="text-foreground-secondary">
            The portfolio CMS API could not be reached. Please verify the
            backend service is running and refresh this page.
          </p>
        </div>
      </div>
    </Container>
  );
}
