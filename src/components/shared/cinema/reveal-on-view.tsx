"use client";

import { useRef } from "react";
import { useRevealOnView } from "@/hooks/use-reveal-on-view";

type RevealOnViewProps = {
  className?: string;
  threshold?: number;
  children: React.ReactNode;
};

/** Plays the .mask-word, .reveal-item and .reveal-line animations inside it once it scrolls into view. */
export function RevealOnView({ className, threshold, children }: RevealOnViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  useRevealOnView(ref, threshold);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
