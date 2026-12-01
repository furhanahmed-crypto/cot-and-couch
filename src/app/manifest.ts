import type { MetadataRoute } from "next";
import { BRAND } from "@/constants/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND.name,
    short_name: BRAND.name,
    description: BRAND.description,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.colors.background,
    theme_color: BRAND.colors.primary,
    icons: [
      { src: BRAND.icons.app192, sizes: "192x192", type: "image/png" },
      { src: BRAND.icons.app512, sizes: "512x512", type: "image/png" },
    ],
  };
}
