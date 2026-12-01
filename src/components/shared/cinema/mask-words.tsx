import { cn } from "@/lib/utils";

type MaskWordsProps = {
  text: string;
  /** "intro" plays on page load; "view" waits for a parent RevealOnView. */
  trigger: "intro" | "view";
  className?: string;
};

/**
 * Splits a line into words that each rise out of their own mask (see .mask-word in cinema.css).
 * Screen readers get the whole line once; the split copies are hidden from them.
 */
export function MaskWords({ text, trigger, className }: MaskWordsProps) {
  const words = text.split(" ");
  return (
    <span className={cn(trigger === "intro" && "mask-words-intro", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, index) => (
          <span key={index}>
            <span className="mask-word">
              <span style={{ "--i": index } as React.CSSProperties}>{word}</span>
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}
