import { cn } from "@/lib/utils";

type HeroDotsProps = { count: number; selected: number; onPick: (index: number) => void };

const DOT_ACTIVE = "w-8 bg-foreground";
const DOT_IDLE = "w-4 bg-foreground/20 hover:bg-foreground/40";

/** Slide picker under the home hero. */
export function HeroDots({ count, selected, onPick }: HeroDotsProps) {
  return (
    <div className="flex gap-2" role="tablist" aria-label="Delivery photos">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          role="tab"
          aria-selected={index === selected}
          aria-label={`Show photo ${index + 1}`}
          className={cn("h-1 rounded-full transition-all duration-500", index === selected ? DOT_ACTIVE : DOT_IDLE)}
          onClick={() => onPick(index)}
        />
      ))}
    </div>
  );
}
