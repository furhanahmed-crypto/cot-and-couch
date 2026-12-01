// Copy for the home page FAQ and reviews sections.

/** Answers come from the client's price lists and how the showroom works today. */
export const FAQS = [
  {
    id: "visit",
    question: "Can I see the furniture before I buy?",
    answer:
      "Yes. Every bed range, sofa and mattress brand is on the floor at our Lingampally showroom. Sit on it, lie on it and compare finishes before you decide. Use “Plan a visit” on any product and we'll confirm a time.",
  },
  {
    id: "delivery",
    question: "How long does delivery take?",
    answer:
      "Sofas are made fresh for each order and take 3 to 10 days depending on the model. Beds and mattresses in standard sizes usually go out sooner. We confirm the date when you order.",
  },
  {
    id: "custom",
    question: "Do you make custom sizes and designs?",
    answer:
      "Yes. Beds and mattresses can be made to your length and width, and any sofa can be changed in size, fabric or pattern. Tick “I need a custom size” on the product page and we'll confirm the price.",
  },
  {
    id: "warranty",
    question: "What warranty do your beds come with?",
    answer:
      "It depends on the range: 2 years on Ideal, 3 on Optimum and Essential, 4 on Cushion, 5 on Prime and Premium, and 8 years on the all-teak Royal range. After-sales service is available on every bed.",
  },
  {
    id: "payment",
    question: "Can I pay online?",
    answer:
      "Not yet. Build your cart here, then send it to us on WhatsApp or bring it to the showroom. We'll confirm prices and take an advance when you order.",
  },
  {
    id: "prices",
    question: "Are the prices on the site final?",
    answer:
      "They're our current showroom prices. Custom sizes, carved designs and premium fabrics are priced on the design you choose, so we'll always confirm the total before you pay.",
  },
] as const;

/**
 * SAMPLE reviews so the section can be designed and reviewed. They are not from real customers:
 * replace them with genuine reviews (with permission) and set REVIEWS_ARE_SAMPLES to false.
 * While this is true the section is hidden in production builds.
 */
export const REVIEWS_ARE_SAMPLES = true;

export const REVIEWS = [
  { id: "r1", name: "Sample review", area: "Miyapur", product: "Prime Range Cot", rating: 5, text: "We compared three bed ranges side by side in the showroom and chose Prime. Delivery was on the promised day and the fitting was neat." },
  { id: "r2", name: "Sample review", area: "Gachibowli", product: "Luxury High Back sofa", rating: 5, text: "The high back is exactly what my parents needed. They changed the fabric for us at no fuss and it arrived within a week." },
  { id: "r3", name: "Sample review", area: "Kukatpally", product: "Ortho Support mattress", rating: 4, text: "Trying the mattresses in person made the choice easy. Clear prices and no pressure from the staff." },
  { id: "r4", name: "Sample review", area: "Lingampally", product: "3-Seater Sofacumbed", rating: 5, text: "Perfect for our small flat: a sofa by day and a guest bed at night. Sturdy and comfortable." },
] as const;
