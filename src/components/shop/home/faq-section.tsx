import { FAQS } from "@/constants/home-content";
import { FaqPicker } from "./faq-picker";
import { HomeSectionHeader } from "./home-section-header";

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 space-y-10">
      <HomeSectionHeader
        eyebrow="Questions"
        title="Before you visit"
        lead="Delivery, custom sizes, warranty and payment: the things customers ask us most."
        count={FAQS.length}
      />
      <FaqPicker />
    </section>
  );
}
