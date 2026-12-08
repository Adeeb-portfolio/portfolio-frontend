import Image from "next/image";
import { ImageIcon } from "lucide-react";

interface AdminImagePreviewProps {
  src?: string;
  alt: string;
  aspect?: "square" | "video" | "portrait";
}

export function AdminImagePreview({
  src,
  alt,
  aspect = "video",
}: AdminImagePreviewProps) {
  const aspectClass =
    aspect === "square"
      ? "aspect-square max-w-[160px]"
      : aspect === "portrait"
        ? "aspect-[4/5] max-w-[200px]"
        : "aspect-[16/9] max-w-sm";

  if (!src || src.trim() === "") {
    return (
      <div
        className={`flex ${aspectClass} w-full flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-border bg-background-secondary p-4 text-center`}
      >
        <ImageIcon className="h-6 w-6 text-foreground-muted" aria-hidden="true" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
          No preview image selected
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative ${aspectClass} w-full overflow-hidden rounded-sm border border-border bg-background-secondary`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes="380px"
        className="object-cover"
      />
    </div>
  );
}
