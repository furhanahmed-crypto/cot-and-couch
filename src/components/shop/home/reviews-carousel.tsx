"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { REVIEWS } from "@/constants/home-content";
import { cn } from "@/lib/utils";
import { ReviewCard } from "./review-card";

const AUTOPLAY_MS = 5000;

/** Three reviews at a time on desktop, one on phones; the middle one is in focus. */
export function ReviewsCarousel() {
  const [selected, setSelected] = useState(0);
  const plugins = useMemo(() => [Autoplay({ delay: AUTOPLAY_MS, stopOnInteraction: true })], []);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center" }, plugins);

  const onSelect = useCallback(() => emblaApi && setSelected(emblaApi.selectedScrollSnap()), [emblaApi]);
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div>
      <div ref={emblaRef} className="overflow-hidden" aria-roledescription="carousel" aria-label="Customer reviews">
        <div className="flex touch-pan-y items-stretch py-6">
          {REVIEWS.map((review, index) => (
            <div key={review.id} className="min-w-0 shrink-0 grow-0 basis-full px-2 sm:basis-1/2 lg:basis-1/3" aria-roledescription="slide">
              <ReviewCard {...review} isFocused={index === selected} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-center gap-3">
        <Button type="button" variant="outline" size="icon" aria-label="Previous review" onClick={() => emblaApi?.scrollPrev()}>
          <ChevronLeft className="size-4" />
        </Button>
        <div className="flex gap-1.5">
          {REVIEWS.map((review, index) => (
            <button
              key={review.id}
              type="button"
              aria-label={`Show review ${index + 1}`}
              aria-current={index === selected}
              onClick={() => emblaApi?.scrollTo(index)}
              className={cn("h-2 rounded-full transition-all", index === selected ? "w-5 bg-foreground" : "w-2 bg-border hover:bg-muted-foreground/40")}
            />
          ))}
        </div>
        <Button type="button" variant="outline" size="icon" aria-label="Next review" onClick={() => emblaApi?.scrollNext()}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
