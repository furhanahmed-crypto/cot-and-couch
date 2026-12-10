import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));

/** Product photos are served from the R2 bucket's public address (R2_PUBLIC_URL). */
function getR2ImagePatterns(): NonNullable<NextConfig["images"]>["remotePatterns"] {
  const publicUrl = process.env.R2_PUBLIC_URL;
  if (!publicUrl) return [];
  const url = new URL(publicUrl);
  return [{ protocol: "https", hostname: url.hostname, pathname: "/**" }];
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root,
  },
  experimental: {
    serverActions: {
      // Photos are uploaded one per request; each is at most 4 MB (MAX_IMAGE_MB) plus form overhead.
      bodySizeLimit: "5mb",
    },
  },
  images: {
    remotePatterns: getR2ImagePatterns(),
  },
  async redirects() {
    return [{ source: "/shortlist", destination: "/wishlist", permanent: true }];
  },
};

export default nextConfig;
