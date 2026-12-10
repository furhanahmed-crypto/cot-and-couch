/**
 * Brand manifest: the single source of truth for who we are and how we look.
 * Import it with `@brand` (see tsconfig.json). Store contact details (address, phone,
 * WhatsApp, timings) are edited by staff in Admin → Store and live in the database.
 *
 * Never put secrets here: this file ships in the browser bundle and in git.
 */

/** Production URL. Set NEXT_PUBLIC_SITE_URL in Vercel; local dev falls back to localhost. */
function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const BRAND = {
  name: "Cot & Couch",
  tagline: "Teakwood beds, sofas and mattresses, made to last.",
  description:
    "Browse beds, sofas and mattresses from the Cot & Couch showroom in Lingampally, Hyderabad. See prices, save favourites to your wishlist and plan your visit.",
  city: "Hyderabad",
  locality: "Lingampally",
  siteUrl: resolveSiteUrl(),
  locale: "en_IN",

  /** `v` busts browser caches when a file is replaced in place. */
  logos: {
    light: "/images/logo/logo-light.png?v=2",
    dark: "/images/logo/logo-dark.png?v=2",
    white: "/images/logo/logo-white.png?v=2",
    /** Intrinsic size of the three wordmark files above. */
    width: 2086,
    height: 754,
  },

  /** The client's original square logo (house + CC + tagline), transparent PNGs. Used on the sign-in screens. */
  originalLogo: {
    light: "/images/logo/original-logo.png",
    /** Same logo in a lighter tone for dark backgrounds. */
    dark: "/images/logo/original-logo-dark.png",
    width: 700,
    height: 629,
  },

  icons: {
    /** /favicon.ico is src/app/favicon.ico. */
    faviconLight: "/images/brand/favicon-light.png",
    faviconDark: "/images/brand/favicon-dark.png",
    apple: "/images/brand/apple-icon.png",
    app192: "/images/brand/icon-192.png",
    app512: "/images/brand/icon-512.png",
  },

  /** Mirrors the tokens in src/app/globals.css (used where CSS variables cannot reach). */
  colors: {
    primary: "#c65d2e", // terracotta
    secondary: "#f0e2d4", // sand
    background: "#fff8f0", // cream
    backgroundDark: "#16110e",
  },

  seo: {
    title: "Cot & Couch · Beds, sofas and mattresses in Hyderabad",
    keywords: ["teakwood beds", "sofas", "mattresses", "furniture showroom", "Lingampally", "Hyderabad"],
    shareImage: {
      url: "/images/brand/share-card.jpg",
      width: 1200,
      height: 630,
      alt: "Cot & Couch: teakwood beds, sofas and mattresses from our Lingampally showroom.",
    },
  },

  /** Home page hero. Every stat comes from the client's price lists. */
  hero: {
    eyebrow: "Furniture showroom · Lingampally, Hyderabad",
    ringText: "Cot & Couch · Blend your comfort · Lingampally · ",
    stats: [
      { value: "Up to 8 yrs", label: "warranty on teakwood beds" },
      { value: "3–10 days", label: "sofas made fresh to order" },
    ],
  },

  /** Closing headline at the top of the site footer. */
  closing: {
    headline: "The best seat in the house is waiting for you.",
    lead: "Every bed, sofa and mattress is on our floor. Sit, lie down, take your time, then choose the one that feels like home.",
  },

  /** About Us page. Contact details still come from Admin → Store. */
  about: {
    headline: "A showroom you can sit in before you buy.",
    lead: "Cot & Couch is a furniture showroom in Lingampally, Hyderabad. We make and sell teakwood beds, sofas and mattresses you can try on the floor — then take home when they feel right.",
    paragraphs: [
      "Browse ranges and prices online, save what you like to your wishlist, then visit us to sit, lie down and compare. Our team helps you pick size, finish and add-ons that fit your room.",
      "Sofas are made fresh to order. Beds come in clear quality ranges with warranties printed on our price lists. Mattress brands we stock are ones we trust for everyday sleep.",
    ],
  },

  /** Copy for the sign-in and sign-up screens. */
  auth: {
    headline: "Furniture you can sit on before you buy.",
    loginTitle: "Welcome back",
    loginDescription: "Sign in to see prices, your wishlist and your cart.",
    registerTitle: "Create your account",
    registerDescription: "Save favourites, build a cart and book a showroom visit.",
    highlights: [
      { label: "Beds", text: "Teakwood ranges in five sizes" },
      { label: "Sofas", text: "Made to order, delivered in 3–10 days" },
      { label: "Mattresses", text: "Six trusted brands, every size" },
      { label: "Showroom", text: "Visit us in Lingampally, Hyderabad" },
    ],
  },

  /**
   * Temporary admin login for local development. Only the variable NAMES live here:
   * the values are set in .env.local and read on the server (src/lib/auth/admin-login.ts).
   */
  adminEnv: {
    email: "ADMIN_EMAIL",
    password: "ADMIN_PASSWORD",
  },
} as const;
