import { cn } from "@/lib/utils";

/** Fine moving noise over a scene. The parent needs `relative overflow-hidden`. */
export function FilmGrain({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="film-grain" />
    </div>
  );
}
