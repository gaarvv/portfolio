/**
 * The site's address, for canonical links, the sitemap and structured data:
 * SITE_URL if it's set, otherwise Vercel's production domain, otherwise the
 * local server.
 */
export const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

/** An absolute address on this site. */
export const absolute = (path: string) => new URL(path, siteUrl).href;
