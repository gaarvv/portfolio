import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Screenshots carry small text, so they get a higher quality than the default 75.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
