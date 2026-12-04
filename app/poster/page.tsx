import type { Metadata } from "next";
import PosterStage from "./poster-stage";

/**
 * Not linked from the site. scripts/render-posters.mjs opens this page to
 * capture public/images/portrait.webp from the same scene the site renders.
 */
export const metadata: Metadata = {
  title: "Portrait poster",
  robots: { index: false, follow: false },
};

export default function PosterPage() {
  return <PosterStage />;
}
