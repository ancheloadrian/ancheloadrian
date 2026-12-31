import type { Metadata } from "next";
import { aboutParagraphs, education, profile, site, skills } from "@/content";
import { Site } from "@/ui/site";
import { jsonLd, person } from "./seo";

/** The one address of this page, for when it can be reached at several (metadataBase is in layout.tsx). */
export const metadata: Metadata = { alternates: { canonical: "/" } };

const [city, country] = profile.location.split(", ");
/** A profile page about one person. Every value is on the page as well. */
const graph = [
  // the site's name in Google's results, which would otherwise be guessed from the address
  { "@type": "WebSite", name: site.title, alternateName: profile.fullName, url: site.url },
  {
    "@type": "ProfilePage",
    name: site.title,
    description: site.description,
    url: site.url,
    inLanguage: "en-GB",
    mainEntity: {
      ...person,
      givenName: profile.firstName,
      familyName: profile.lastName,
      jobTitle: profile.role,
      description: aboutParagraphs[0].map((part) => part.text).join(""),
      worksFor: { "@type": "Organization", name: profile.employer },
      address: { "@type": "PostalAddress", addressLocality: city, addressCountry: country },
      alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
      hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: `${education.degree}, ${education.honours}` },
      knowsAbout: skills.flatMap((group) => group.items),
    },
  },
];

export default function Page() {
  return (
    <>
      <Site />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(graph)} />
    </>
  );
}
