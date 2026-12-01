"use client";

import { useSyncExternalStore } from "react";

/** The showroom's clock, whatever the visitor's own time zone. */
const SHOWROOM_TIME_ZONE = "Asia/Kolkata";
const TICK_MS = 15_000;

const timeFormat = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: SHOWROOM_TIME_ZONE,
});

function subscribe(onTick: () => void): () => void {
  const id = window.setInterval(onTick, TICK_MS);
  return () => window.clearInterval(id);
}

const readTime = (): string => timeFormat.format(new Date());
/** The server cannot know the visitor's "now"; the time appears once the page hydrates. */
const readServerTime = (): null => null;

/** "Lingampally · 4:32 pm" with a breathing dot, so the footer feels live. */
export function ShowroomClock({ place }: { place: string }) {
  const time = useSyncExternalStore(subscribe, readTime, readServerTime);
  return (
    <p className="inline-flex items-center gap-2 text-xs tracking-wide text-cinema-foreground/70">
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
      </span>
      <span>
        {place} <span aria-hidden>·</span> <time className="tabular-nums">{time ?? "—"}</time>
      </span>
    </p>
  );
}
