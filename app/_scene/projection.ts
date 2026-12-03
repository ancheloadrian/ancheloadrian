import { PerspectiveCamera, Vector3 } from "three";
import type { CameraPose } from "./choreography";

const tmp = new Vector3();
const fwd = new Vector3();

/**
 * Places the camera for a pose, then shifts its image (a lens shift, via
 * setViewOffset) so `frameCenter` lands on `anchor` and `frameH` world units
 * fill the panel height. Perspective comes only from the camera position, so
 * the same pose rendered into the poster image matches the live canvas.
 */
export function applyCamera(camera: PerspectiveCamera, pose: CameraPose, viewW: number, viewH: number, panelH: number) {
  const [tx, ty, tz] = pose.target;
  const cp = Math.cos(pose.pitch);
  camera.position.set(
    tx + pose.dist * Math.sin(pose.yaw) * cp,
    ty + pose.dist * Math.sin(pose.pitch),
    tz + pose.dist * Math.cos(pose.yaw) * cp,
  );
  camera.up.set(0, 1, 0);
  camera.lookAt(tx, ty, tz);
  camera.fov = pose.fov;
  camera.aspect = 1;
  camera.clearViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();

  tmp.set(pose.frameCenter[0], pose.frameCenter[1], pose.frameCenter[2]);
  camera.getWorldDirection(fwd);
  const depth = Math.max(0.05, tmp.clone().sub(camera.position).dot(fwd));
  const ndc = tmp.project(camera);
  const tanHalf = Math.tan((pose.fov * Math.PI) / 360);
  const frameNdcH = pose.frameH / (depth * tanHalf);
  const full = (panelH * pose.frameFill * 2) / frameNdcH;
  const vx = ((ndc.x + 1) / 2) * full;
  const vy = ((1 - ndc.y) / 2) * full;
  camera.setViewOffset(full, full, vx - pose.anchor[0], vy - pose.anchor[1], viewW, viewH);
  camera.updateProjectionMatrix();
}

/** Projects a world point to canvas pixels. */
export function toScreen(camera: PerspectiveCamera, p: Vector3, viewW: number, viewH: number, out: { x: number; y: number; z: number }) {
  tmp.copy(p).project(camera);
  out.x = ((tmp.x + 1) / 2) * viewW;
  out.y = ((1 - tmp.y) / 2) * viewH;
  out.z = tmp.z;
  return out;
}

/**
 * CSS matrix3d that maps a w×h element (origin top-left) onto the quad
 * p0 (top-left), p1 (top-right), p2 (bottom-right), p3 (bottom-left).
 */
export function quadMatrix(w: number, h: number, p: Array<{ x: number; y: number }>): string {
  const [p0, p1, p2, p3] = p;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  let g = 0;
  let hh = 0;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) {
    const den = dx1 * dy2 - dx2 * dy1;
    g = (dx3 * dy2 - dx2 * dy3) / den;
    hh = (dx1 * dy3 - dx3 * dy1) / den;
  }
  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + hh * p3.x;
  const c = p0.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + hh * p3.y;
  const f = p0.y;
  // Scale the unit square to w×h.
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map((v) => (Math.abs(v) < 1e-12 ? 0 : v).toPrecision(10)).join(",")})`;
}
