import type { MetadataRoute } from "next";
/** The shop needs a sign-in, so only the public pages are worth crawling. Staff and account pages are kept out. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/cart", "/shortlist", "/my-orders"] },
  };
}
