import { RevealOnView } from "@/components/shared/cinema/reveal-on-view";

/**
 * The brand name set huge across the bottom of the page. Letters rise in one by one, then lift
 * under the pointer. Full letterforms stay visible (not cropped). Decorative only: the logo
 * above already names the brand for screen readers.
 */
export function FooterWordmark({ text }: { text: string }) {
  return (
    <RevealOnView threshold={0.4} className="select-none px-4 pb-6 md:px-6 md:pb-10">
      <p
        aria-hidden
        className="mx-auto max-w-7xl text-center font-heading text-[clamp(3.5rem,15.5vw,14rem)] leading-none tracking-tight whitespace-nowrap text-cinema-foreground/30"
      >
        {Array.from(text).map((letter, index) =>
          letter === " " ? (
            <span key={index} className="inline-block w-[0.22em]" />
          ) : (
            <span key={index} className="mask-word">
              <span style={{ "--i": index } as React.CSSProperties}>
                <span className="wordmark-letter">{letter}</span>
              </span>
            </span>
          ),
        )}
      </p>
    </RevealOnView>
  );
}
