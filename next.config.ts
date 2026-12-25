import type { NextConfig } from "next";

/**
 * Caching, on Vercel's CDN and in browsers:
 *
 * - The page is prerendered at build time, so the CDN serves it from cache
 *   and drops that copy on the next deploy. Browsers revalidate it each visit.
 * - Everything under /_next/static (the JavaScript, including three.js and
 *   the shaders, the CSS, the self-hosted fonts and the imported images) has a
 *   content hash in its name, and Next.js serves it with
 *   `public, max-age=31536000, immutable`. That can't be overridden here, and
 *   doesn't need to be.
 * - Files in /public keep their names between deploys, so they get a short
 *   browser cache and a long CDN cache that revalidates in the background.
 */
const nextConfig: NextConfig = {
  images: {
    // Screenshots carry small text, so they get a higher quality than the default 75.
    qualities: [75, 90],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/llms.txt",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" },
          { key: "CDN-Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
