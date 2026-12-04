"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { scenePalette } from "../_lib/scene-config";
import { Screen } from "../_screens/screen";
import { SCREEN_H, SCREEN_W } from "../_screens/tokens";
import { workspacePanel } from "./choreography";
import { getLayout, getTimeline, subscribe } from "./timeline";

const WorkspaceCanvas = dynamic(() => import("./workspace-canvas"), { ssr: false });

/**
 * The sticky layer that carries the 3D scene from the hero to the end of the
 * chapters. It sits above the page (pointer-events off) and is clipped to the
 * panel outline, so the scene always lives inside the pale panel. Mounted
 * only in the live mode; the static layout never loads three.js.
 */
export default function SceneLayer() {
  const [live, setLive] = useState(false);
  const [visible, setVisible] = useState(true);
  const host = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      // Respect a change of heart about motion without a reload.
      if (reduce.matches && !new URLSearchParams(location.search).get("scene")) {
        root.dataset.scene = "static";
        root.removeAttribute("data-scene-ready");
      }
      setLive(root.dataset.scene === "live");
    };
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);

  // Pause rendering whenever the layer is off screen.
  useEffect(() => {
    const el = host.current;
    if (!el || !live) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "64px" });
    io.observe(el);
    return () => io.disconnect();
  }, [live]);

  // Keep the phone copy column just below the compact scene.
  useEffect(() => {
    if (!live) return;
    return subscribe(() => {
      const layout = getLayout();
      if (!layout.ready || !layout.compact) return;
      const p = workspacePanel(layout);
      const v = `${Math.round(p.y + p.h + 14)}px`;
      if (document.documentElement.style.getPropertyValue("--scene-compact-bottom") !== v) {
        document.documentElement.style.setProperty("--scene-compact-bottom", v);
      }
    });
  }, [live]);

  const onReady = useCallback(() => {
    // Two frames: one to render, one to be sure it has been composited.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        document.documentElement.setAttribute("data-scene-ready", "");
      }),
    );
  }, []);

  // Fade the hero's scroll badge as soon as the story starts moving.
  useEffect(() => {
    if (!live) return;
    const badge = document.querySelector<HTMLElement>("[data-hero-scroll-badge]");
    return subscribe(() => {
      if (badge) badge.style.opacity = getTimeline().intro > 0.015 ? "0" : "";
    });
  }, [live]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      data-scene-layer
      className="only-live pointer-events-none sticky top-0 z-20 h-lvh w-full overflow-hidden [contain:layout_paint]"
    >
      <div
        ref={clip}
        className="show-when-ready absolute inset-0 overflow-hidden transition-opacity duration-500"
        style={{ background: scenePalette.mist, clipPath: "inset(100%)" }}
      >
        {live && <WorkspaceCanvas clip={clip} screen={screen} onReady={onReady} active={visible} />}
        <div
          ref={screen}
          className="absolute top-0 left-0 origin-top-left overflow-hidden rounded-[6px]"
          style={{ width: SCREEN_W, height: SCREEN_H, opacity: 0 }}
        >
          {live && <LiveScreen />}
        </div>
      </div>
    </div>
  );
}

function useScreenState() {
  const chapter = useSyncExternalStore(subscribe, () => getTimeline().screenChapter, () => -1);
  const step = useSyncExternalStore(subscribe, () => getTimeline().screenStep, () => 0);
  return { chapter, step };
}

function LiveScreen() {
  const { chapter, step } = useScreenState();
  return <Screen chapter={chapter} step={step} />;
}
