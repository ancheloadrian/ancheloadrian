import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "./_lib/content";
import "./globals.css";

// Headlines: Bodoni Moda, variable in weight and optical size (SIL OFL).
const bodoni = localFont({
  src: "./_fonts/BodoniModa-opsz-wght-latin.woff2",
  variable: "--font-bodoni",
  weight: "400 900",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

// Body copy and labels: Outfit, light and regular (SIL OFL).
const outfit = localFont({
  src: "./_fonts/Outfit-wght-latin.woff2",
  variable: "--font-outfit",
  weight: "100 900",
  display: "swap",
});

// Code excerpts and part codes on the laptop screens (SIL OFL).
const jetbrains = localFont({
  src: "./_fonts/JetBrainsMono-wght-latin.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    type: "website",
    locale: "en",
  },
  twitter: {
    card: "summary",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#f8f8f5",
};

/**
 * Runs before first paint. Chooses the live 3D layout only when motion is
 * welcome and WebGL works; everything else gets the static layout, so the
 * page never flashes from one to the other. `?scene=static` or `?scene=live`
 * forces a mode for testing.
 */
const sceneModeScript = `(function(){var d=document.documentElement,m="static";try{var q=new URLSearchParams(location.search).get("scene");if(q==="static"||q==="live"){m=q}else if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){var c=document.createElement("canvas"),g=c.getContext("webgl2")||c.getContext("webgl");if(g){m="live";var x=g.getExtension("WEBGL_lose_context");x&&x.loseContext()}}}catch(e){}d.setAttribute("data-scene",m)})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${outfit.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sceneModeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
