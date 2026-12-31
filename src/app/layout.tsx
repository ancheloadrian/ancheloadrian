import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { profile, site } from "@/content";
import "./globals.css";

/* Fonts are self-hosted (OFL, licences beside the files) so builds never need
   the network. Host Grotesk 800 is the display face; JetBrains Mono is for code. */
const host = localFont({
  src: "./fonts/HostGrotesk-Variable.woff2",
  variable: "--font-host",
  weight: "300 800",
  display: "swap",
});

const mono = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
});

/* The icons and the share image are files in this folder (favicon.ico, icon.png,
   apple-icon.png, opengraph-image.png and its .alt.txt); Next.js adds their tags.
   `npm run brand` makes them. The words are `site` in content.ts; the canonical links and the
   structured data are in the pages (page.tsx, work/case.tsx), so the 404 page doesn't carry
   them. */
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s · ${site.title}` }, // the case studies put their name first
  description: site.description,
  authors: [{ name: profile.fullName }],
  openGraph: { type: "website", siteName: site.title, title: site.title, description: site.description, locale: "en_GB", url: "/" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#f8f8f5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scene: "loading" until the WebGL stage is ready, then "live" (or "static" without WebGL)
    <html lang="en-GB" data-scene="loading" className={`${host.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
