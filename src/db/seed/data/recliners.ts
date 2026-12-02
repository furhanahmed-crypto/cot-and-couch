// Source: docs/client/sofa-price-list-nov-2026.pdf, RECLINERS column. Every recliner on the sheet
// is a product here; none is a sofa add-on.
// - AFFORDABLE and PREMIUM rows: standalone recliners, one product per range. The sheet gives no
//   seat count, so `seats` is null. "Motor" on the Premium row is the same type as "Motorized".
// - LUXURY HIGH BACK and PREMIUM LUXURY HIGH BACK rows: "Add manual recliner 9,000/seat" and
//   "Add motor 14,500/seat" (same on both rows). One product, one recliner seat per unit, built to
//   match those sofas: the customer orders as many seats as they want reclining. `seats` stays null
//   (the name already says one seat).
import type { RangeProductSeed } from "./sofas";

const SIZE = { manual: "Manual", motorized: "Motorized", rrr: "RRR (rocking, revolving)" } as const;

export const RECLINER_PRODUCTS: RangeProductSeed[] = [
  {
    name: "Affordable Recliner", slug: "affordable-recliner",
    variants: [
      { sizeLabel: SIZE.manual, seats: null, price: 21800 },
      { sizeLabel: SIZE.motorized, seats: null, price: 25800 },
      { sizeLabel: SIZE.rrr, seats: null, price: 25800 },
    ],
    addons: [],
  },
  {
    name: "Premium Recliner", slug: "premium-recliner",
    variants: [
      { sizeLabel: SIZE.manual, seats: null, price: 25800 },
      { sizeLabel: SIZE.motorized, seats: null, price: 29800 },
      { sizeLabel: SIZE.rrr, seats: null, price: 27800 },
    ],
    addons: [],
  },
  {
    name: "High Back Recliner Seat", slug: "high-back-recliner-seat",
    variants: [
      { sizeLabel: SIZE.manual, seats: null, price: 9000 },
      { sizeLabel: SIZE.motorized, seats: null, price: 14500 },
    ],
    addons: [],
  },
];
