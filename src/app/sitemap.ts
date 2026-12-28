import type { MetadataRoute } from "next";
import { portrait } from "@/lib/portrait";
import { absolute } from "@/lib/url";

/**
 * The site is one page. Its photo is listed with it, so image search can tie
 * the photo to the page. `lastModified` is the time of the build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absolute("/"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: portrait ? [absolute(portrait.src)] : undefined,
    },
  ];
}
