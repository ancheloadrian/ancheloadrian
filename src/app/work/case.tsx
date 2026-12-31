import type { Metadata } from "next";
import { casePath, caseProjects, caseStudies, caseTitle, profile, site } from "@/content";
import { CasePage } from "@/ui/case-study";
import { jsonLd, person } from "../seo";

/* A case study on a page of its own, for search engines, shared links and new tabs. Opened from the
   home page the same case study slides over it instead (CaseView in src/ui/case-study.tsx).

   Each has a small route file beside this one instead of one [slug] route for all: with Cache
   Components a [slug] route answers addresses that don't exist with 200, not 404, and its settings
   break a static export. */

const find = (slug: string) => {
  const p = caseProjects.find((x) => x.slug === slug);
  if (!p) throw new Error(`No case study called "${slug}" in src/content.ts`);
  return p;
};

export function caseMetadata(slug: string): Metadata {
  const p = find(slug);
  const title = caseTitle(p), description = caseStudies[slug].context, url = casePath(slug);
  // the site's share card, src/app/opengraph-image.png: a page with an openGraph of its own loses it
  const images = [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: site.cardAlt }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: site.title, title, description, url, locale: "en_GB", authors: [profile.fullName], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function Case({ slug }: { slug: string }) {
  const p = find(slug);
  const cs = caseStudies[slug], url = `${site.url}${casePath(slug)}`;
  return (
    <>
      <CasePage slug={slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          { "@type": "Article", headline: caseTitle(p), description: cs.context, url, mainEntityOfPage: url, inLanguage: "en-GB", keywords: cs.keywords, author: person },
          // the path Google shows above the result
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Selected work", item: `${site.url}/#work` },
              { "@type": "ListItem", position: 2, name: p.title, item: url },
            ],
          },
        ])}
      />
    </>
  );
}
