import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // WebP only reaches browsers without AVIF, which couldn't show the AVIF
    // sources at all.
    formats: ["image/avif", "image/webp"],
    // Next encodes AVIF at quality − 20, so 90 gives AVIF 70: no visible loss
    // on the screenshots' text. As the only entry it is also every image's
    // default, so the components need no `quality`.
    qualities: [90],
    // Small steps where mockups show phones and tablets a few dozen pixels
    // wide, so each gets close to the width it needs instead of twice it.
    imageSizes: [64, 96, 128, 160, 192, 256, 320, 384, 480],
    // The screenshots never change under the same name, so each variant is
    // transformed once and then served from the cache for a month.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/sobre",
        permanent: false,
      },
      {
        source: "/en",
        destination: "/en/about",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
