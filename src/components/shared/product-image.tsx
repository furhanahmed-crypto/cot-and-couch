import Image from "next/image";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

const PLACEHOLDER_LABEL = "Photo coming soon";

/** The one placeholder for a product without a photo. Fills its (relative) parent. `compact` = icon only, for thumbnails. */
export function ProductPhotoPlaceholder({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div
      role={compact ? undefined : "img"}
      aria-label={compact ? undefined : PLACEHOLDER_LABEL}
      className={cn("absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-muted text-muted-foreground", className)}
    >
      <ImageOff className={compact ? "size-4 opacity-60" : "size-6 opacity-60"} aria-hidden />
      {compact ? <span className="sr-only">{PLACEHOLDER_LABEL}</span> : <span className="text-xs">{PLACEHOLDER_LABEL}</span>}
    </div>
  );
}

type ProductPhotoProps = {
  /** The first product photo, or null/empty when the product has none (renders the placeholder). */
  url: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  compact?: boolean;
};

/** A product photo that fills its relative parent, or the placeholder when there is no photo. */
export function ProductPhoto({ url, alt, sizes, priority = false, compact = false }: ProductPhotoProps) {
  if (!url) return <ProductPhotoPlaceholder compact={compact} />;
  return <Image src={url} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />;
}
