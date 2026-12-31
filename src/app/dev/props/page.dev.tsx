"use client";

/* Dev-only (see next.config.ts): the props sheet. Row 1 and 2: the two floating
   props on the landing screen at moments of their idle motion (the same code
   that moves them on the page). Row 3: the objects on the landing's cards.
   `npm run design:props` screenshots #sheet into design/3d/props-sheet.png.
   ?bg=<css colour> changes the backdrop, ?t=<seconds> the first sampled time. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { addStudio, setupRenderer } from "@/scene/lighting";
import * as props from "@/scene/props";

const COLS = 8, CW = 190, CH = 190;
/** Moments of the clapperboard's motion: two of its sway, then one clap from lift to open. */
const CLAP = [0, 2.6, 4.72, 4.765, 4.9, 5.5, 5.75, 6.4];
let started = false;

export default function PropsSheet() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (started || !canvas.current) return;
    started = true;
    (async () => {
      if (document.fonts) await document.fonts.ready;
      const q = new URLSearchParams(location.search);
      const t0 = Number(q.get("t") ?? 0);
      const dtCol = Number(q.get("dt") ?? 0.9);
      const ROWS = 3;
      const W = CW * COLS, H = CH * ROWS;
      const renderer = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);
      setupRenderer(renderer);
      renderer.setScissorTest(true);
      const cell = (c: number, r: number, obj: THREE.Object3D, size: number) => {
        const scene = new THREE.Scene();
        addStudio(renderer, scene);
        scene.add(obj);
        const d = 15.4, viewH = size * 1.55;
        const cam = new THREE.PerspectiveCamera((2 * Math.atan(viewH / 2 / d) * 180) / Math.PI, CW / CH, 0.1, 100);
        cam.position.set(0, 0, d);
        cam.lookAt(0, 0, 0);
        renderer.setViewport(c * CW, (ROWS - 1 - r) * CH, CW, CH);
        renderer.setScissor(c * CW, (ROWS - 1 - r) * CH, CW, CH);
        renderer.render(scene, cam);
      };
      for (let c = 0; c < COLS; c++) {
        const t = t0 + c * dtCol;
        const b = props.makeClapper();
        props.poseClapper(b, CLAP[c], false);
        cell(c, 0, b, props.PROP_SPAN / 1.55);
        const k = props.makeCursor();
        props.poseCursor(k, t, false);
        cell(c, 1, k, props.PROP_SPAN / 1.55);
      }
      const ids = Object.keys(props.FAN_OBJECTS) as Array<keyof typeof props.FAN_OBJECTS>;
      ids.forEach((id, c) => {
        const obj = props.makeFanObject(id);
        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());
        const ctr = box.getCenter(new THREE.Vector3());
        obj.position.sub(ctr);
        const wrap = new THREE.Group();
        wrap.add(obj);
        cell((c * (COLS - 1)) / (ids.length - 1), 2, wrap, Math.max(size.x, size.y) / 1.3);
      });
      document.title = "ready";
    })().catch((e: Error) => {
      document.title = `error: ${e.message}`;
      console.error(e);
    });
  }, []);
  return (
    <div id="sheet" style={{ width: CW * COLS + 80, boxSizing: "border-box", padding: 40, background: "linear-gradient(#f8f8f5 0 78%, #e5ff00 78% 100%)", color: "#222220", fontFamily: "var(--font-sans)" }}>
      <h1 style={{ margin: 0, fontSize: 40, fontWeight: 800, letterSpacing: "-0.04em" }}>Props · sheet</h1>
      <p style={{ margin: "6px 0 18px", fontSize: 15, color: "#6b6b66" }}>
        Rendered from src/scene/props.ts. Rows: the clapperboard at rest and through one clap, the cursor through its idle motion (one column every 0.9 s), then the objects on the landing&rsquo;s cards, which sit half on paper and half on the lime card.
      </p>
      <canvas ref={canvas} style={{ width: CW * COLS, height: CH * 3, display: "block" }} />
    </div>
  );
}
