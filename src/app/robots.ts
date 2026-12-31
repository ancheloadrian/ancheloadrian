import type { MetadataRoute } from "next";
import { site } from "@/content";

/** Search engines may read everything. (The dev-only pages under /dev don't exist in a production build.) */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
