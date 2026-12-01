import { REVIEWS, REVIEWS_ARE_SAMPLES } from "@/constants/home-content";
import { HomeSectionHeader } from "./home-section-header";
import { ReviewsCarousel } from "./reviews-carousel";

/** Hidden on the live site while the reviews are still samples (see constants/home-content.ts). */
export function ReviewsSection() {
  if (REVIEWS_ARE_SAMPLES && process.env.NODE_ENV === "production") return null;
  return (
    <section id="reviews" className="scroll-mt-24 space-y-4">
      <HomeSectionHeader
        eyebrow="Reviews"
        title="Homes we've furnished"
        lead="What families across Hyderabad say after their delivery."
        count={REVIEWS.length}
      />
      <ReviewsCarousel />
    </section>
  );
}
