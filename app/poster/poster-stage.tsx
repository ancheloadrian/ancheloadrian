"use client";

import dynamic from "next/dynamic";

const PosterCanvas = dynamic(() => import("../_scene/poster-canvas"), { ssr: false });

export default function PosterStage() {
  return (
    <>
      {/* Transparent page, so the capture keeps its alpha channel. */}
      <style>{"html,body{background:transparent!important}"}</style>
      <PosterCanvas />
    </>
  );
}
