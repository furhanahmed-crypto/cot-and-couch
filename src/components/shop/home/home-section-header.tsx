type HomeSectionHeaderProps = { eyebrow: string; title: string; lead?: string; count?: number };

/** Eyebrow, heading and intro used by the home page sections, with an optional large faded count. */
export function HomeSectionHeader({ eyebrow, title, lead, count }: HomeSectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>
        <h2 className="font-heading text-3xl tracking-tight text-balance md:text-4xl">{title}</h2>
        {lead ? <p className="text-pretty text-muted-foreground">{lead}</p> : null}
      </div>
      {count ? (
        <p aria-hidden className="font-heading text-6xl leading-none tabular-nums text-foreground/10 md:text-7xl">
          {String(count).padStart(2, "0")}
        </p>
      ) : null}
    </div>
  );
}
