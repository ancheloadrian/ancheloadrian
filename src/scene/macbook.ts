import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/* A Space Gray MacBook Pro–style laptop, modelled to read as the real thing:
   a two-part unibody with a seam, a black keyboard well with legended keys,
   speaker grilles either side, a glass trackpad, ports on the left, a dark
   hinge, and a thin lid with a black glass face. No logo.
   Units match the head. Origin: centre of the base's bottom face; +z is the
   front edge; the lid hinges at the back edge. */

export const MB = {
  w: 1.9,
  d: 1.32,
  t: 0.074,
  lidT: 0.028,
  r: 0.085,
  screenW: 1.76,
  screenH: 1.1,
  bezelTop: 0.064,
};

function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A slab with rounded corners in plan and rounded edges; lies flat, bottom at y=0. */
function slab(w: number, d: number, t: number, r: number, bevel: number, seg = 6) {
  const g = new THREE.ExtrudeGeometry(roundedRectShape(w - bevel * 2, d - bevel * 2, Math.max(r - bevel, 0.005)), {
    depth: Math.max(t - bevel * 2, 0.0005),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: seg,
    curveSegments: 18,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  g.computeVertexNormals();
  return g;
}

export type MacMaterials = {
  alu: THREE.MeshPhysicalMaterial;
  seam: THREE.MeshStandardMaterial;
  well: THREE.MeshStandardMaterial;
  key: THREE.MeshPhysicalMaterial;
  pad: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
  gasket: THREE.MeshStandardMaterial;
  screen: THREE.MeshBasicMaterial;
  hinge: THREE.MeshPhysicalMaterial;
  grille: THREE.MeshBasicMaterial;
  port: THREE.MeshStandardMaterial;
};

/* ---------------------------------------------------------------- keyboard */
type Key = { x: number; z: number; w: number; d: number; label?: string; sub?: string; small?: boolean; align?: "l" | "r" | "c" };

const U = 1.62 / 14.5; // key pitch
const GAP = 0.016;
const KB_W = 1.62;

function keyboardLayout(): { keys: Key[]; depth: number } {
  type K = [number, string?, string?, ("l" | "r" | "c")?];
  const letters = (s: string) => s.split("").map((c) => [1, c] as K);
  const fkeys = ["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"].map((f) => [14.5 / 14, f] as K);
  const rows: Array<{ h: number; keys: K[] }> = [
    { h: 0.62, keys: [[14.5 / 14, "esc", undefined, "l"], ...fkeys, [14.5 / 14, "◯"]] },
    { h: 1, keys: [[1, "~", "`"], [1, "!", "1"], [1, "@", "2"], [1, "#", "3"], [1, "$", "4"], [1, "%", "5"], [1, "^", "6"], [1, "&", "7"], [1, "*", "8"], [1, "(", "9"], [1, ")", "0"], [1, "_", "–"], [1, "+", "="], [1.5, "delete", undefined, "r"]] },
    { h: 1, keys: [[1.5, "tab", undefined, "l"], ...letters("QWERTYUIOP"), [1, "{", "["], [1, "}", "]"], [1, "|", "\\"]] },
    { h: 1, keys: [[1.75, "caps lock", undefined, "l"], ...letters("ASDFGHJKL"), [1, ":", ";"], [1, "\"", "'"], [1.75, "return", undefined, "r"]] },
    { h: 1, keys: [[2.25, "shift", undefined, "l"], ...letters("ZXCVBNM"), [1, "<", ","], [1, ">", "."], [1, "?", "/"], [2.25, "shift", undefined, "r"]] },
    { h: 1, keys: [[1, "fn", undefined, "l"], [1, "control", "⌃", "l"], [1, "option", "⌥", "l"], [1.25, "command", "⌘", "l"], [4.75, ""], [1.25, "command", "⌘", "r"], [1, "option", "⌥", "r"], [3.25, "arrows"]] },
  ];
  const keys: Key[] = [];
  let z = 0;
  for (const row of rows) {
    let x = -KB_W / 2;
    const depth = row.h * U - GAP;
    for (const [kw, label, sub, align] of row.keys) {
      const width = kw * U - GAP;
      if (label === "arrows") {
        const aw = U - GAP;
        const cx = x + GAP / 2;
        keys.push({ x: cx + aw / 2, z: z + depth * 0.75, w: aw, d: depth * 0.48, label: "◀", small: true });
        keys.push({ x: cx + U + aw / 2, z: z + depth * 0.25, w: aw, d: depth * 0.46, label: "▲", small: true });
        keys.push({ x: cx + U + aw / 2, z: z + depth * 0.77, w: aw, d: depth * 0.46, label: "▼", small: true });
        keys.push({ x: cx + 2 * U + aw / 2, z: z + depth * 0.75, w: aw, d: depth * 0.48, label: "▶", small: true });
      } else {
        const word = !!label && label.length > 2 && !/^F\d/.test(label);
        keys.push({ x: x + (kw * U) / 2, z: z + depth / 2, w: width, d: depth, label, sub, small: word || row.h < 1, align: align ?? "c" });
      }
      x += kw * U;
    }
    z += row.h * U;
  }
  return { keys, depth: z };
}

/** The whole keyboard drawn flat at its real layout: keys, legends and the well between them. */
function keyboardTexture(keys: Key[], depth: number) {
  const pxu = 1300;
  const W = Math.round(KB_W * pxu), H = Math.round(depth * pxu);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0b0b0c";
  g.fillRect(0, 0, W, H);
  const font = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";
  for (const k of keys) {
    const x = (k.x - k.w / 2 + KB_W / 2) * pxu, y = (k.z - k.d / 2) * pxu, w = k.w * pxu, h = k.d * pxu;
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#18191b");
    grad.addColorStop(1, "#111214");
    g.fillStyle = grad;
    g.beginPath();
    g.roundRect(x, y, w, h, 12);
    g.fill();
    if (!k.label) continue;
    g.fillStyle = "#c9cbcf";
    g.textBaseline = "middle";
    if (k.label === "◯") {
      // Touch ID
      g.strokeStyle = "#3d3e42"; g.lineWidth = 3;
      g.beginPath(); g.roundRect(x + 14, y + 10, w - 28, h - 20, 18); g.stroke();
      continue;
    }
    if (k.small) {
      const size = k.label.length > 3 ? 21 : 26;
      if (k.sub) {
        g.font = `400 30px ${font}`;
        g.textAlign = k.align === "r" ? "left" : "right";
        g.fillText(k.sub, k.align === "r" ? x + 16 : x + w - 16, y + 30);
      }
      g.font = `500 ${size}px ${font}`;
      g.textAlign = k.align === "r" ? "right" : k.align === "l" ? "left" : "center";
      const tx = k.align === "r" ? x + w - 16 : k.align === "l" ? x + 16 : x + w / 2;
      g.fillText(k.label, tx, k.align === "c" ? y + h / 2 : y + h - 24);
    } else if (k.sub) {
      g.textAlign = "center";
      g.font = `500 26px ${font}`;
      g.fillText(k.label, x + w / 2, y + h * 0.32);
      g.font = `500 30px ${font}`;
      g.fillText(k.sub, x + w / 2, y + h * 0.68);
    } else {
      g.textAlign = "center";
      g.font = `500 36px ${font}`;
      g.fillText(k.label, x + w / 2, y + h / 2 + 2);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function grilleTexture() {
  const c = document.createElement("canvas");
  c.width = 96; c.height = 768;
  const g = c.getContext("2d")!;
  g.fillStyle = "rgba(8,8,9,0.92)";
  const step = 9;
  for (let y = 6, row = 0; y < c.height - 4; y += step * 0.866, row++) {
    for (let x = 6 + ((row % 2) * step) / 2; x < c.width - 4; x += step) {
      g.beginPath(); g.arc(x, y, 2.1, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function macMaterials(): MacMaterials {
  return {
    alu: new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#8a8d92"), metalness: 1, roughness: 0.36, envMapIntensity: 1.25 }),
    seam: new THREE.MeshStandardMaterial({ color: new THREE.Color("#1b1c1e"), roughness: 0.7 }),
    well: new THREE.MeshStandardMaterial({ color: new THREE.Color("#ffffff"), roughness: 0.65, metalness: 0 }),
    key: new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#ffffff"), roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.6 }),
    pad: new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#85888d"), metalness: 0.85, roughness: 0.24, clearcoat: 0.45, clearcoatRoughness: 0.12 }),
    glass: new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#040506"), roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }),
    gasket: new THREE.MeshStandardMaterial({ color: new THREE.Color("#0d0d0e"), roughness: 0.8 }),
    screen: new THREE.MeshBasicMaterial({ color: new THREE.Color("#0a0d13") }),
    hinge: new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#2b2c2f"), metalness: 0.75, roughness: 0.38 }),
    grille: new THREE.MeshBasicMaterial({ map: grilleTexture(), transparent: true, depthWrite: false }),
    port: new THREE.MeshStandardMaterial({ color: new THREE.Color("#111214"), roughness: 0.6 }),
  };
}

export class MacBook {
  readonly root = new THREE.Group();
  /** Rotates about the hinge (x axis); 0 = shut, ~1.85 rad = open. */
  readonly lid = new THREE.Group();
  readonly materials: MacMaterials;
  /** Display corners in lid space: top-left, top-right, bottom-right, bottom-left. */
  readonly screenCorners: THREE.Vector3[];
  private screenNormal = new THREE.Vector3(0, 0, 1);

  constructor(materials = macMaterials()) {
    this.materials = materials;
    const m = materials;
    const { w, d, t, lidT, r } = MB;

    // Base: bottom case, a dark seam, then the top case
    const bottomH = 0.024;
    const bottom = new THREE.Mesh(slab(w - 0.008, d - 0.008, bottomH, r - 0.004, 0.011), m.alu);
    this.root.add(bottom);
    const seam = new THREE.Mesh(slab(w - 0.014, d - 0.014, 0.004, r - 0.007, 0.001, 2), m.seam);
    seam.position.y = bottomH - 0.0015;
    this.root.add(seam);
    const top = new THREE.Mesh(slab(w, d, t - bottomH - 0.0015, r, 0.009), m.alu);
    top.position.y = bottomH + 0.0015;
    this.root.add(top);

    // Keyboard: a black well with legended keys
    const { keys, depth } = keyboardLayout();
    const kbBack = -d / 2 + 0.095;
    const tex = keyboardTexture(keys, depth);
    m.well.map = tex;
    m.key.map = tex;
    const wellGeo = new THREE.ShapeGeometry(roundedRectShape(KB_W + 0.022, depth + 0.02, 0.022), 6);
    {
      // planar UVs across the keyboard so the well shows the same drawing as the keys
      const pos = wellGeo.attributes.position as THREE.BufferAttribute;
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = (pos.getX(i) + KB_W / 2) / KB_W;
        uv[i * 2 + 1] = (pos.getY(i) + depth / 2) / depth;
      }
      wellGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    const well = new THREE.Mesh(wellGeo, m.well);
    well.rotation.x = -Math.PI / 2;
    well.position.set(0, t + 0.0004, kbBack + depth / 2);
    this.root.add(well);

    const keyGeo = new RoundedBoxGeometry(1, 0.009, 1, 2, 0.0035);
    const inst = new THREE.InstancedMesh(keyGeo, m.key, keys.length);
    const mat4 = new THREE.Matrix4();
    const kq = new THREE.Quaternion();
    keys.forEach((k, i) => {
      mat4.compose(new THREE.Vector3(k.x, t + 0.0045, kbBack + k.z), kq, new THREE.Vector3(k.w, 1, k.d));
      inst.setMatrixAt(i, mat4);
    });
    inst.instanceMatrix.needsUpdate = true;
    // key tops sample the keyboard drawing at their own place on the deck
    m.key.onBeforeCompile = (sh) => {
      sh.uniforms.kbBack = { value: kbBack };
      sh.uniforms.kbSize = { value: new THREE.Vector2(KB_W, depth) };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float kbBack; uniform vec2 kbSize; varying vec2 vKb; varying float vTop;")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vec4 kp = instanceMatrix * vec4(position, 1.0);
          vKb = vec2((kp.x + kbSize.x * 0.5) / kbSize.x, 1.0 - (kp.z - kbBack) / kbSize.y);
          vTop = normal.y;`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vKb; varying float vTop;")
        .replace("#include <map_fragment>", `
          vec4 kbc = texture2D(map, vKb);
          diffuseColor.rgb *= mix(vec3(0.06, 0.062, 0.066), kbc.rgb, smoothstep(0.6, 0.95, vTop));`);
    };
    this.root.add(inst);

    // Speaker grilles either side of the keyboard
    for (const s of [-1, 1]) {
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(0.085, depth - 0.02), m.grille);
      gr.rotation.x = -Math.PI / 2;
      gr.position.set(s * (KB_W / 2 + 0.072), t + 0.0005, kbBack + depth / 2);
      this.root.add(gr);
    }

    // Trackpad: glass with a hairline border
    const padW = 0.9, padD = 0.5;
    const padZ = d / 2 - 0.065 - padD / 2;
    const border = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(padW + 0.006, padD + 0.006, 0.042), 8), m.seam);
    border.rotation.x = -Math.PI / 2;
    border.position.set(0, t + 0.0003, padZ);
    this.root.add(border);
    const pad = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(padW, padD, 0.04), 8), m.pad);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, t + 0.0007, padZ);
    this.root.add(pad);

    // Ports on the left side: MagSafe, two Thunderbolt, headphone
    const portY = bottomH + (t - bottomH) * 0.45;
    const addPort = (z: number, len: number, h: number) => {
      const p = new THREE.Mesh(new RoundedBoxGeometry(0.004, h, len, 2, Math.min(h, len) * 0.45), m.port);
      p.position.set(-w / 2 + 0.0005, portY, z);
      this.root.add(p);
    };
    addPort(-0.42, 0.1, 0.02);
    addPort(-0.26, 0.06, 0.017);
    addPort(-0.16, 0.06, 0.017);
    addPort(0.36, 0.022, 0.022);

    // Hinge cover
    const hingeLen = w - 0.36;
    const hinge = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, hingeLen, 6, 20), m.hinge);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, t - 0.004, -d / 2 + 0.02);
    this.root.add(hinge);

    // Lid, built lying flat in its own space (+y = outer face), hinged at the back edge
    this.lid.position.set(0, t + 0.002, -d / 2 + 0.03);
    this.root.add(this.lid);
    const lidBody = new THREE.Group();
    const panelLen = d - 0.012;
    const shell = new THREE.Mesh(slab(w, panelLen, lidT, r, 0.009), m.alu);
    shell.position.set(0, 0.001, panelLen / 2);
    lidBody.add(shell);
    const gasket = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(w - 0.016, panelLen - 0.016, r - 0.01), 10), m.gasket);
    gasket.rotation.x = Math.PI / 2;
    gasket.position.set(0, 0.0006, panelLen / 2);
    lidBody.add(gasket);
    const face = new THREE.Mesh(new THREE.ShapeGeometry(roundedRectShape(w - 0.03, panelLen - 0.03, r - 0.016), 10), m.glass);
    face.rotation.x = Math.PI / 2;
    face.position.set(0, 0.0003, panelLen / 2);
    lidBody.add(face);
    const sx = MB.screenW, sz = MB.screenH;
    const screenFar = panelLen - MB.bezelTop;
    const screenNear = screenFar - sz;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), m.screen);
    screen.rotation.x = Math.PI / 2;
    screen.position.set(0, 0.0001, (screenFar + screenNear) / 2);
    lidBody.add(screen);
    this.lid.add(lidBody);

    const y = -0.0002;
    this.screenCorners = [
      new THREE.Vector3(-sx / 2, y, screenFar),
      new THREE.Vector3(sx / 2, y, screenFar),
      new THREE.Vector3(sx / 2, y, screenNear),
      new THREE.Vector3(-sx / 2, y, screenNear),
    ];
    this.setLid(1.85);
  }

  /** Opening angle in radians: 0 shut, π/2 upright, ~1.85 (106°) working angle. */
  setLid(angle: number) {
    this.lid.rotation.x = -angle;
  }

  /** World-space display corners (TL, TR, BR, BL) and how squarely the display faces `eye`. */
  screenQuad(eye: THREE.Vector3, out: THREE.Vector3[]): number {
    this.lid.updateWorldMatrix(true, false);
    for (let i = 0; i < 4; i++) out[i].copy(this.screenCorners[i]).applyMatrix4(this.lid.matrixWorld);
    this.screenNormal.set(0, -1, 0).transformDirection(this.lid.matrixWorld);
    const c = out[0].clone().add(out[2]).multiplyScalar(0.5);
    return this.screenNormal.dot(eye.clone().sub(c).normalize());
  }
}

/** Soft shadow masks (white = shadow) for grounding objects; used as alpha maps. */
export function softShadowTexture(kind: "rect" | "round", size = 256): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, size, size);
  if (kind === "rect") {
    for (let i = 0; i < 18; i++) {
      const p = size * (0.06 + i * 0.012);
      g.fillStyle = `rgba(255,255,255,${0.055 + i * 0.004})`;
      g.beginPath();
      g.roundRect(p, p, size - 2 * p, size - 2 * p, size * 0.12);
      g.fill();
    }
  } else {
    const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    r.addColorStop(0, "rgba(255,255,255,0.9)");
    r.addColorStop(0.45, "rgba(255,255,255,0.45)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(c);
}
