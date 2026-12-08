import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoMarkProps {
  alt?: string;
  sizeClassName?: string;
  sizes?: string;
  priority?: boolean;
}

export function BrandLogoMark({
  alt = "Mohammad Adeeb",
  sizeClassName = "h-8 w-8 sm:h-9 sm:w-9",
  sizes = "40px",
  priority = false,
}: BrandLogoMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full border border-champagne/80 bg-navy",
        sizeClassName
      )}
    >
      <Image
        src="/images/ma-logo.jpeg"
        alt={alt}
        fill
        preload={priority}
        sizes={sizes}
        className="object-cover object-top"
      />
    </span>
  );
}
