import { contact, profile, site } from "@/content";

/* What the pages tell search engines in schema.org's words, built from content.ts so no fact is typed
   twice. The email address and the phone number are left out on purpose: here they would only feed
   scrapers. */

/** Adrian, the same person on every page. His name in the site's title has the other order. */
export const person = {
  "@type": "Person",
  "@id": `${site.url}/#adrian`,
  name: profile.fullName,
  alternateName: site.title,
  url: site.url,
  sameAs: [contact.linkedinUrl],
};

/** For <script type="application/ld+json">. "<" is escaped so that no text in there can ever close
    the script early. */
export const jsonLd = (graph: ReadonlyArray<object>) => ({
  __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c"),
});
