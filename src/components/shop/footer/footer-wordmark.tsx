import { RevealOnView } from "@/components/shared/cinema/reveal-on-view";

/**
 * The brand name set huge across the bottom of the page, cropped by the footer edge like
 * closing credits. Letters rise in one by one, then lift under the pointer. Decorative only:
 * the logo above already names the brand for screen readers.
 */
export function FooterWordmark({ text }: { text: string }) {
  return (
    <RevealOnView threshold={0.4} className="select-none overflow-hidden px-4 md:px-6">
      <p
        aria-hidden
        className="mx-auto -mb-[0.18em] max-w-7xl text-center font-heading text-[clamp(3.5rem,15.5vw,14rem)] leading-none tracking-tight whitespace-nowrap"
      >
        {Array.from(text).map((letter, index) =>
          letter === " " ? (
            <span key={index} className="inline-block w-[0.22em]" />
          ) : (
            <span key={index} className="mask-word">
              <span style={{ "--i": index } as React.CSSProperties}>
                <span className="wordmark-letter bg-gradient-to-b from-cinema-foreground to-cinema-foreground/0 bg-clip-text text-transparent">{letter}</span>
              </span>
            </span>
          ),
        )}
      </p>
    </RevealOnView>
  );
}
