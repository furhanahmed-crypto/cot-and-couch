import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_RATING = 5;

type ReviewCardProps = { name: string; area: string; product: string; rating: number; text: string; isFocused: boolean };

/** One customer review: quote, stars, name and what they bought. The centred card is lifted. */
export function ReviewCard({ name, area, product, rating, text, isFocused }: ReviewCardProps) {
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all duration-500 motion-reduce:transition-none",
        isFocused ? "opacity-100 shadow-md lg:scale-[1.03]" : "opacity-70 lg:scale-[0.96]",
      )}
    >
      <span aria-hidden className="pointer-events-none absolute -top-3 -right-1 font-heading text-8xl leading-none text-foreground/5">
        ”
      </span>
      <p className="flex gap-0.5 text-foreground" aria-label={`${rating} out of ${MAX_RATING} stars`}>
        {Array.from({ length: MAX_RATING }, (_, index) => (
          <Star key={index} aria-hidden className={cn("size-4", index < rating ? "fill-current" : "opacity-25")} />
        ))}
      </p>
      <blockquote className="relative mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">“{text}”</blockquote>
      <footer className="mt-6 flex items-center gap-3">
        <span aria-hidden className="grid size-10 place-items-center rounded-full bg-secondary text-xs font-semibold">
          {initials}
        </span>
        <div className="min-w-0 text-sm leading-tight">
          <p className="font-medium">{name}, {area}</p>
          <p className="truncate text-xs text-muted-foreground">{product}</p>
        </div>
      </footer>
    </article>
  );
}
