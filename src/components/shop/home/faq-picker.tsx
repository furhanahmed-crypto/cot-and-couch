"use client";

import { useState } from "react";
import { FAQS } from "@/constants/home-content";
import { cn } from "@/lib/utils";

const pad = (value: number) => String(value).padStart(2, "0");

/** Question list on one side, the chosen answer on the other (stacked on phones). */
export function FaqPicker() {
  const [activeId, setActiveId] = useState<string>(FAQS[0].id);
  const activeIndex = Math.max(0, FAQS.findIndex((faq) => faq.id === activeId));
  const active = FAQS[activeIndex];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
      <ol className="space-y-1 border-l border-primary/25 pl-5">
        {FAQS.map((faq, index) => {
          const isActive = faq.id === activeId;
          return (
            <li key={faq.id} className="relative">
              <span
                aria-hidden
                className={cn(
                  "absolute top-1/2 -left-[1.6rem] size-2.5 -translate-y-1/2 rounded-full border-2 border-background",
                  isActive ? "bg-primary" : "bg-border",
                )}
              />
              <button
                type="button"
                aria-expanded={isActive}
                aria-controls="faq-answer"
                onClick={() => setActiveId(faq.id)}
                className={cn(
                  "flex w-full items-start justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors",
                  isActive ? "bg-primary/10 text-foreground ring-1 ring-primary/25" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
                )}
              >
                <span className="font-heading text-base leading-snug sm:text-lg">{faq.question}</span>
                <span className={cn("shrink-0 pt-1 text-xs tabular-nums", isActive ? "text-primary" : "opacity-60")}>{pad(index + 1)}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div
        id="faq-answer"
        aria-live="polite"
        className="h-fit rounded-3xl border border-border border-t-primary/50 bg-card p-6 shadow-[inset_0_3px_0_0_color-mix(in_srgb,var(--primary)_55%,transparent)] sm:p-8 lg:sticky lg:top-24"
      >
        <p className="text-xs font-medium tabular-nums text-primary">
          Question {pad(activeIndex + 1)} of {pad(FAQS.length)}
        </p>
        <h3 className="mt-3 font-heading text-xl sm:text-2xl">{active.question}</h3>
        <p className="mt-4 leading-relaxed text-muted-foreground">{active.answer}</p>
      </div>
    </div>
  );
}
