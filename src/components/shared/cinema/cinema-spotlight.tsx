"use client";

import { useEffect, useRef } from "react";

/**
 * Warm light that follows the pointer across its parent scene (footer, featured). Writes CSS variables straight to the
 * element (no re-renders) and only listens on devices with a real hover pointer.
 */
export function CinemaSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = ref.current;
    const stage = light?.parentElement;
    if (!light || !stage || !window.matchMedia("(hover: hover)").matches) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = stage.getBoundingClientRect();
        light.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
        light.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
      });
    };
    const onEnter = () => light.setAttribute("data-active", "true");
    const onLeave = () => light.setAttribute("data-active", "false");

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerenter", onEnter);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerenter", onEnter);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} aria-hidden className="cinema-spotlight pointer-events-none absolute inset-0" />;
}
