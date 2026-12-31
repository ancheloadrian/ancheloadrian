import type { MetadataRoute } from "next";
import { casePath, caseProjects, site } from "@/content";

/** The home page and a page per case study. There is no lastModified: a build date would claim a
    change on every deploy. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...caseProjects.map((p) => ({ url: `${site.url}${casePath(p.slug)}` }))];
}
