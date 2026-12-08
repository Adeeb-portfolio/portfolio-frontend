import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";

export default function ProjectNotFound() {
  return (
    <div className="py-20 sm:py-28">
      <Container className="max-w-2xl">
        <Card elevated className="p-8 sm:p-12 text-center space-y-6">
          <div className="flex justify-center">
            <Badge variant="champagne">404 · Project Not Found</Badge>
          </div>
          <h1 className="editorial-heading text-4xl font-semibold text-foreground">
            This project record does not exist.
          </h1>
          <p className="text-sm leading-relaxed text-foreground-secondary">
            The project slug may have changed or is currently unpublished. Browse
            all available portfolio projects below.
          </p>
          <div className="flex justify-center">
            <Link
              href="/projects"
              className={buttonStyles({ variant: "primary", size: "md" })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to Projects</span>
            </Link>
          </div>
        </Card>
      </Container>
    </div>
  );
}
