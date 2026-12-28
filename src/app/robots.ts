import type { MetadataRoute } from "next";
import { absolute } from "@/lib/url";

/** Every crawler may read everything, and the sitemap says what there is. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absolute("/sitemap.xml"),
  };
}
