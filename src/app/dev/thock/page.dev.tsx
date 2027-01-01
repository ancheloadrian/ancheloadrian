"use client";

/* Dev-only (see next.config.ts): Thock's model sheet, rendered from the same
   code as the page. `npm run design:thock` screenshots #sheet into
   design/characters/thock-sheet.png. Columns are poses, rows are views. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { addStudio, setupRenderer } from "@/scene/lighting";
import { Thock, THOCK_H, THOCK_PAL, THOCK_W } from "@/scene/thock";

const POSES = [
  { id: "rest", label: "Rest" },
  { id: "wave", label: "Wave" },
  { id: "cheer", label: "Cheer" },
  { id: "crouch", label: "Crouch (take-off)" },
  { id: "up", label: "Launch" },
  { id: "tuck", label: "Cartwheel" },
  { id: "fall", label: "Fall" },
  { id: "land", label: "Land" },
  { id: "knocked", label: "Hit, rocking" },
  { id: "balance", label: "Losing balance" },
  { id: "plunge", label: "Knocked off" },
  { id: "puzzled", label: "Puzzled (film)" },
] as const;
const FLIGHT: Record<string, number> = { crouch: 0.06, up: 0.14, tuck: 0.45, fall: 0.82, land: 0.96 };
/** The fifth hit: losing his balance, then falling, and how far he has turned over by then. */
const OVER: Record<string, { teeter?: number; plunge?: number; tumble: number }> = { balance: { teeter: 1, tumble: 0.45 }, plunge: { plunge: 1, tumble: 2.4 } };
const VIEWS = [
  { label: "Landing view", pitch: 0.08, yaw: -0.2 },
  { label: "Three-quarter", pitch: 0.2, yaw: -0.75 },
  { label: "From above", pitch: 0.55, yaw: 0.35 },
];
const CW = 200, CH = 230;

let started = false;

export default function ThockSheet() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (started || !canvas.current) return;
    started = true;
    (async () => {
      if (document.fonts) await document.fonts.ready;
      const W = CW * POSES.length, H = CH * VIEWS.length;
      const renderer = new THREE.WebGLRenderer({ canvas: canvas.current!, antialias: true, alpha: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);
      setupRenderer(renderer);
      renderer.setScissorTest(true);
      VIEWS.forEach((v, r) => {
        POSES.forEach((p, c) => {
          const scene = new THREE.Scene();
          const st = addStudio(renderer, scene);
          const th = new Thock(st.env);
          th.root.rotation.set(v.pitch, v.yaw, 0, "YXZ");
          scene.add(th.root);
          const d = 14, viewH = THOCK_H * 1.75;
          const cam = new THREE.PerspectiveCamera((2 * Math.atan(viewH / 2 / d) * 180) / Math.PI, CW / CH, 0.1, 100);
          cam.position.set(0, THOCK_H * 0.5, d);
          cam.lookAt(0, THOCK_H * 0.5, 0);
          th.lookAt2D(0.2, 0.05);
          if (p.id in FLIGHT) th.flight = FLIGHT[p.id];
          if (p.id === "wave") th.wave();
          if (p.id === "cheer") th.cheer();
          if (p.id === "puzzled") th.puzzled = 1;
          Object.assign(th, OVER[p.id]);
          for (let k = 0; k < 60; k++) {
            if (p.id === "knocked" && k === 50) th.knock(-0.44); // as far as he goes, ten frames later
            th.update(1 / 60, (p.id === "wave" ? 0.5 : 1) + k / 60, false);
          }
          th.root.updateMatrixWorld(true);
          th.fadeLegends(cam.position);
          renderer.setViewport(c * CW, (VIEWS.length - 1 - r) * CH, CW, CH);
          renderer.setScissor(c * CW, (VIEWS.length - 1 - r) * CH, CW, CH);
          renderer.render(scene, cam);
        });
      });
      document.title = "ready";
    })().catch((e: Error) => {
      document.title = `error: ${e.message}`;
      console.error(e);
    });
  }, []);

  const swatches: Array<[string, string]> = [
    ["Body", THOCK_PAL.body],
    ["Helmet, mitts, boots", THOCK_PAL.signal],
    ["Smile", THOCK_PAL.mouth],
    ["Smile rim", THOCK_PAL.lip],
    ["Pupils", THOCK_PAL.pupil],
  ];
  return (
    <div id="sheet" style={{ width: 120 + CW * POSES.length + 80, boxSizing: "border-box", padding: 40, background: "#f8f8f5", color: "#222220", fontFamily: "var(--font-sans)" }}>
      <h1 style={{ margin: 0, fontSize: 44, fontWeight: 800, letterSpacing: "-0.04em" }}>Thock · model sheet</h1>
      <p style={{ margin: "6px 0 22px", fontSize: 16, color: "#6b6b66" }}>
        Rendered from src/scene/thock.ts. Box: {THOCK_W} wide × {THOCK_H} tall in his units (soles to helmet top, mitt to mitt).
      </p>
      <div style={{ display: "grid", gridTemplateColumns: `120px ${CW * POSES.length}px`, alignItems: "start" }}>
        <div />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${POSES.length}, ${CW}px)`, fontSize: 14, fontWeight: 700, textAlign: "center" }}>
          {POSES.map((p) => <span key={p.id}>{p.label}</span>)}
        </div>
        <div style={{ display: "grid", gridTemplateRows: `repeat(${VIEWS.length}, ${CH}px)`, fontSize: 14, fontWeight: 700 }}>
          {VIEWS.map((v) => <span key={v.label} style={{ alignSelf: "center" }}>{v.label}</span>)}
        </div>
        <canvas ref={canvas} style={{ width: CW * POSES.length, height: CH * VIEWS.length, display: "block" }} />
      </div>
      <div style={{ display: "flex", gap: 28, marginTop: 24, marginLeft: 120 }}>
        {swatches.map(([name, hex]) => (
          <div key={name} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14 }}>
            <span style={{ width: 28, height: 28, borderRadius: 8, background: hex, border: "1px solid #d3d4cf" }} />
            <span><b>{name}</b> {hex}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
