import type { MetadataRoute } from "next";
import { casePath, caseProjects, site } from "@/content";
import { KEYBOARD_PATH } from "@/keyboard/words";

/** The home page, a page per case study and the keyboard CV. There is no lastModified: a build date
    would claim a change on every deploy. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [...caseProjects.map((p) => casePath(p.slug)), KEYBOARD_PATH];
  return [{ url: site.url }, ...pages.map((path) => ({ url: `${site.url}${path}` }))];
}
