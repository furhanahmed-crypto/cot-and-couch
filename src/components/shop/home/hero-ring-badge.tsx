import Image from "next/image";
import { BRAND } from "@/constants/brand";

const RING_RADIUS = 38;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const RING_PATH = `M50,50 m-${RING_RADIUS},0 a${RING_RADIUS},${RING_RADIUS} 0 1,1 ${RING_RADIUS * 2},0 a${RING_RADIUS},${RING_RADIUS} 0 1,1 -${RING_RADIUS * 2},0`;

/** Round badge with the brand line turning slowly around the logo mark. */
export function HeroRingBadge() {
  return (
    <div className="relative size-28 rounded-full border border-border bg-background/90 shadow-lg backdrop-blur md:size-32">
      <svg viewBox="0 0 100 100" className="animate-spin-slow absolute inset-0 size-full" aria-hidden>
        <defs>
          <path id="hero-ring" d={RING_PATH} />
        </defs>
        <text className="fill-foreground text-[8.5px] font-medium uppercase">
          <textPath href="#hero-ring" textLength={RING_LENGTH} lengthAdjust="spacing">
            {BRAND.hero.ringText}
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="grid size-12 place-items-center rounded-full bg-secondary md:size-14">
          <Image src="/images/logo/logo-mark-light.png" alt="" width={40} height={40} className="size-8 md:size-9" />
        </span>
      </div>
    </div>
  );
}
