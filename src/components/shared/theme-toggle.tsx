"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function isInside(rect: DOMRect, x: number, y: number): boolean {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * Light / dark toggle with DayFlow-style circle reveal (850ms) from the button.
 * Falls back to an instant switch when view transitions or reduced motion apply.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const buttonRef = useRef<HTMLButtonElement>(null);
  const transitionRef = useRef<ViewTransition | null>(null);
  const [animating, setAnimating] = useState(false);

  function applyTheme(nextDark: boolean) {
    document.documentElement.classList.toggle("dark", nextDark);
    setTheme(nextDark ? "dark" : "light");
  }

  function switchTheme(nextDark: boolean) {
    const button = buttonRef.current;
    if (!button || !document.startViewTransition || window.matchMedia(REDUCED_MOTION).matches) {
      applyTheme(nextDark);
      return;
    }
    const { left, top, width, height } = button.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${left + width / 2}px`);
    root.style.setProperty("--theme-y", `${top + height / 2}px`);
    transitionRef.current?.skipTransition();
    const transition = document.startViewTransition(() => flushSync(() => applyTheme(nextDark)));
    transitionRef.current = transition;
    setAnimating(true);
    void transition.finished.finally(() => {
      if (transitionRef.current !== transition) return;
      transitionRef.current = null;
      setAnimating(false);
    });
  }

  // While a view transition runs, clicks go to <html>; catch clicks on the toggle spot.
  useEffect(() => {
    if (!animating) return;
    const onPointerDown = (event: PointerEvent) => {
      const button = buttonRef.current;
      if (!button || !isInside(button.getBoundingClientRect(), event.clientX, event.clientY)) return;
      event.preventDefault();
      switchTheme(!document.documentElement.classList.contains("dark"));
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  });

  return (
    <Button
      ref={buttonRef}
      type="button"
      variant="ghost"
      size="icon"
      className={className}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => switchTheme(!dark)}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
