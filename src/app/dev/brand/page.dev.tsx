"use client";
/* eslint-disable @next/next/no-img-element -- screenshots only, never shipped */

/* Dev-only (see next.config.ts): the pictures the site shows outside its own page.
   #og    the 1200×630 share card (links pasted into LinkedIn, WhatsApp, Slack…)
   #icon  the browser-tab and home-screen icon
   `npm run brand` screenshots them into src/app/ (opengraph-image.png, icon.png,
   apple-icon.png, favicon.ico), where Next.js picks them up by name.
   They are built from the posters, so run `npm run posters` first if Thock changed. */
import { useEffect } from "react";
import { hero, profile } from "@/content";

const INK = "var(--ink)";

export default function Brand() {
  useEffect(() => {
    const images = [...document.images].map((i) => i.decode().catch(() => {}));
    Promise.all([document.fonts.ready, ...images]).then(() => {
      document.title = "ready";
    });
  }, []);
  const ring = (d: number) => (
    <i key={d} style={{ position: "absolute", left: 600, top: 300, width: d, height: d, margin: `${-d / 2}px 0 0 ${-d / 2}px`, border: "1.5px dashed var(--line)", borderRadius: "50%" }} />
  );
  return (
    <div style={{ display: "grid", gap: 40, padding: 40, background: "#999" }}>
      <div id="og" style={{ position: "relative", width: 1200, height: 630, overflow: "hidden", background: "var(--paper)", color: INK }}>
        {[420, 700, 1000, 1340].map(ring)}
        <div style={{ position: "absolute", left: 56, top: 44, fontSize: 27, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.04 }}>
          {hero.tagline.map((l) => (
            <div key={l}>{l}</div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 56, top: 48, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em", textAlign: "right", lineHeight: 1.3 }}>
          C#, .NET, SQL Server, Azure
          <div style={{ color: "var(--muted)", fontWeight: 600 }}>{profile.location}</div>
        </div>
        <div className="display" style={{ position: "absolute", left: 48, top: 214, fontSize: 212, whiteSpace: "nowrap" }}>{hero.line1}</div>
        <div className="display" style={{ position: "absolute", left: 250, top: 398, fontSize: 212, whiteSpace: "nowrap" }}>{hero.line2}</div>
        <img src="/posters/thock.webp" alt="" style={{ position: "absolute", left: 640, top: 137, width: 330 }} />
        <img src="/posters/clapper.webp" alt="" style={{ position: "absolute", left: 990, top: 158, width: 176 }} />
        <img src="/posters/cursor.webp" alt="" style={{ position: "absolute", left: 76, top: 440, width: 132 }} />
      </div>
      <div id="icon" style={{ position: "relative", width: 512, height: 512, overflow: "hidden", background: "var(--lime)" }}>
        <img src="/posters/thock.webp" alt="" style={{ position: "absolute", left: -88, top: 30, width: 694, maxWidth: "none" }} />
      </div>
    </div>
  );
}
