"use client";

import { useEffect, type RefObject } from "react";

/** Share of the element that must be on screen before it plays. */
const DEFAULT_THRESHOLD = 0.2;

/**
 * Sets data-reveal="armed" on the element, then "shown" the first time it scrolls into view.
 * CSS in cinema.css does the animating. Without JS, or with reduced motion, nothing is armed
 * and the content simply shows.
 */
export function useRevealOnView(ref: RefObject<HTMLElement | null>, threshold = DEFAULT_THRESHOLD) {
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    node.setAttribute("data-reveal", "armed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        node.setAttribute("data-reveal", "shown");
        observer.disconnect();
      },
      { threshold },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      node.removeAttribute("data-reveal");
    };
  }, [ref, threshold]);
}
