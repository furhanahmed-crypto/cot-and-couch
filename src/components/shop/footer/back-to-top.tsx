"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

const RING_RADIUS = 21;
/** Scroll distance (px) before the button appears. */
const SHOW_AFTER_PX = 400;

/**
 * Round "back to top" button fixed to the bottom right of every shop page. It fades in once the
 * page is scrolled, and its ring fills with scroll progress (CSS scroll timeline; a full ring
 * where unsupported). On product pages the CSS in globals.css lifts it above the Visit / Contact
 * buttons. Scrolling follows the page's smooth-scroll setting.
 */
export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const update = () => setIsVisible(window.scrollY > SHOW_AFTER_PX);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <button
      type="button"
      data-back-to-top
      onClick={() => window.scrollTo({ top: 0 })}
      aria-label="Back to top"
      aria-hidden={!isVisible}
      tabIndex={isVisible ? 0 : -1}
      className={cn(
        /* bottom comes from globals.css so it clears the Contact / WhatsApp FABs */
        "fixed right-4 bottom-4 z-30 grid size-12 cursor-pointer place-items-center rounded-full border border-border bg-card/90 text-foreground shadow-lg backdrop-blur outline-none transition duration-300 ease-[cubic-bezier(0.2,0.7,0,1)] hover:-translate-y-1 hover:shadow-xl active:translate-y-0 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:right-6",
        isVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle cx="24" cy="24" r={RING_RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
        <circle
          cx="24"
          cy="24"
          r={RING_RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          className="scroll-progress-ring"
        />
      </svg>
      <ArrowUp className="size-4" aria-hidden />
    </button>
  );
}
