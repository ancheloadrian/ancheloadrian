import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { profile, site } from "@/content";
import { tokens } from "@/generated/tokens";
import { KeyboardPage } from "@/keyboard/ui/keyboard-page";
import { KEYBOARD_PATH, page } from "@/keyboard/words";
import { jsonLd, person } from "../seo";
import "./keyboard.css";

/* Adrian's CV as a small game on a giant keyboard. The main page leads here when Thock has been hit five
   times (src/scene/stage.ts); the address works by itself too, and /keyboard#projects opens a section. */

/** This page's own two typefaces, self-hosted like the others (OFL, licences beside the files). */
const rounded = localFont({
  src: [
    { path: "../fonts/MPLUSRounded1c-700.woff2", weight: "700" },
    { path: "../fonts/MPLUSRounded1c-800.woff2", weight: "800" },
    { path: "../fonts/MPLUSRounded1c-900.woff2", weight: "900" },
  ],
  variable: "--font-rounded",
  display: "swap",
});
const plex = localFont({ src: "../fonts/IBMPlexSans-Variable.woff2", variable: "--font-plex", weight: "100 700", display: "swap" });

const images = [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: site.cardAlt }];
export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: KEYBOARD_PATH },
  openGraph: { type: "website", siteName: site.title, title: page.title, description: page.description, url: KEYBOARD_PATH, locale: "en_GB", images },
  twitter: { card: "summary_large_image", title: page.title, description: page.description, images },
};

/** The browser's own bar takes the colour of the desk, and the board reaches under a phone's notch. */
export const viewport: Viewport = { themeColor: tokens.color.keyboard.mat, viewportFit: "cover" };

const url = `${site.url}${KEYBOARD_PATH}`;

export default function Page() {
  return (
    <>
      <KeyboardPage fonts={`${rounded.variable} ${plex.variable}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd([
          { "@type": "WebPage", name: page.title, description: page.description, url, inLanguage: "en-GB", about: person, author: person, isPartOf: { "@type": "WebSite", name: site.title, alternateName: profile.fullName, url: site.url } },
        ])}
      />
    </>
  );
}
