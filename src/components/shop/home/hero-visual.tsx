"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import Fade from "embla-carousel-fade";
import useEmblaCarousel from "embla-carousel-react";
import { MapPin } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { GalleryPhoto } from "@/types/shop";
import { HeroDots } from "./hero-dots";
import { HeroRingBadge } from "./hero-ring-badge";

const SLIDE_DELAY_MS = 5000;
const FALLBACK_PHOTO = "/images/cots/cover.jpg";

/** Delivered-home photos in a framed carousel, with the ring badge and a "delivered in" chip. */
export function HeroVisual({ photos }: { photos: GalleryPhoto[] }) {
  const [selected, setSelected] = useState(0);
  const plugins = useMemo(() => [Fade(), Autoplay({ delay: SLIDE_DELAY_MS, stopOnInteraction: false, stopOnMouseEnter: true })], []);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 40 }, plugins);

  const onSelect = useCallback(() => emblaApi && setSelected(emblaApi.selectedScrollSnap()), [emblaApi]);
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const slides = photos.length ? photos : [{ id: "fallback", imageUrl: FALLBACK_PHOTO, area: null, deliveryMonth: null, productSlug: null, productName: null }];
  const active = slides[selected] ?? slides[0];
  const caption = [active.area && `Delivered in ${active.area}`, active.deliveryMonth].filter(Boolean).join(" · ");

  return (
    <div className="fade-up-delay relative mx-auto w-full max-w-xl pt-6 pl-6 lg:max-w-[max(18rem,min(36rem,calc((100svh-14rem)*0.8+1.5rem)))]">
      <div aria-hidden className="absolute top-0 right-6 bottom-6 left-0 rounded-[2rem] border border-border" />
      <div ref={emblaRef} className="cinema-open relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted shadow-xl" aria-roledescription="carousel" aria-label="Recent deliveries">
        <div className="flex h-full touch-pan-y">
          {slides.map((slide, index) => (
            <div key={slide.id} className="relative min-w-0 shrink-0 grow-0 basis-full" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}`}>
              <Image src={slide.imageUrl} alt={slide.productName ?? "A recent delivery"} fill priority={index === 0} className={cn("object-cover", index === selected && "ken-burns")} sizes="(max-width:1024px) 90vw, 40vw" />
            </div>
          ))}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
        {caption ? (
          <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 text-sm text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur">
              <MapPin className="size-3.5" aria-hidden /> {caption}
            </span>
            {active.productSlug ? (
              <Link href={ROUTES.product(active.productSlug)} prefetch={false} className="rounded-full bg-white/90 px-3 py-1.5 font-medium text-foreground hover:bg-white">
                View {active.productName}
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="absolute top-0 left-0 -translate-x-2 -translate-y-2 md:-translate-x-6">
        <HeroRingBadge />
      </div>
      {slides.length > 1 ? (
        <div className="mt-4 flex justify-center">
          <HeroDots count={slides.length} selected={selected} onPick={(index) => emblaApi?.scrollTo(index)} />
        </div>
      ) : null}
    </div>
  );
}
