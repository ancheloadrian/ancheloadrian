import type * as THREE from "three";
import type { Board, Key } from "./board";
import { CAP, DESK_Y, PLATE_Y, RIM, TOP_Y } from "./config";
import { clamp, lerp } from "./util";

/* What can be stood on, and what pushes back. Every key top is a platform of its own; the gaps between
   them are real. */

export type Ground = { key: Key | null; y: number };

export function createPhysics(board: Board) {
  const { keys } = board;

  /** The whole key whose flat top covers (x, z), with `pad` of forgiveness at the edges. */
  const keyAt = (x: number, z: number, pad: number) =>
    keys.find((k) => !k.broken && Math.abs(x - k.x) <= k.hx + pad && Math.abs(z - k.z) <= k.hz + pad) ?? null;

  function onRim(x: number, z: number, pad: number) {
    const ax = Math.abs(x), az = Math.abs(z);
    return ax <= RIM.ox + pad && az <= RIM.oz + pad && (ax >= RIM.ix - pad || az >= RIM.iz - pad);
  }

  return {
    keyAt, onRim,

    /** The surface under a point: a key top, the case's rim, or nothing (a gap, open air). */
    groundAt(x: number, z: number, pad: number): Ground | null {
      const key = keyAt(x, z, pad);
      if (key) return { key, y: TOP_Y + key.off };
      return onRim(x, z, pad) ? { key: null, y: RIM.y } : null;
    },

    /** Where a fall ends: the plate inside the case, the desk outside it. */
    floorY: (x: number, z: number) => (Math.abs(x) < RIM.ox && Math.abs(z) < RIM.oz ? PLATE_Y : DESK_Y),

    /** A key top within `range` to steer a near miss onto. Of several, the one in the direction of travel wins. */
    nearestTop(x: number, z: number, vx: number, vz: number, range: number) {
      const sp = Math.hypot(vx, vz) || 1;
      let best: { x: number; z: number; d: number } | null = null, score = Infinity;
      for (const k of keys) {
        if (k.broken) continue;
        const cx = clamp(x, k.x - k.hx, k.x + k.hx), cz = clamp(z, k.z - k.hz, k.z + k.hz);
        const d = Math.hypot(x - cx, z - cz);
        if (d > range || d < 1e-4) continue;
        const along = ((cx - x) * vx + (cz - z) * vz) / (d * sp);
        const s = d * (1 - 0.5 * along);
        if (s < score) { score = s; best = { x: cx, z: cz, d }; }
      }
      return best;
    },

    /** Keeps a body of radius r out of the sides of the keycaps and the case while it is below their tops. */
    resolveSides(p: THREE.Vector3, v: THREE.Vector3, r: number, bodyH: number) {
      for (const k of keys) {
        if (k.broken) continue;
        const top = TOP_Y + k.off, bottom = CAP.y0 + k.off;
        if (p.y >= top - 0.04 || p.y + bodyH <= bottom) continue;
        const t = clamp((p.y - bottom) / CAP.h, 0, 1);
        const ex = lerp(k.bx, k.hx, t) + r, ez = lerp(k.bz, k.hz, t) + r;
        const dx = p.x - k.x, dz = p.z - k.z;
        if (Math.abs(dx) >= ex || Math.abs(dz) >= ez) continue;
        if (ex - Math.abs(dx) < ez - Math.abs(dz)) { const s = dx >= 0 ? 1 : -1; p.x = k.x + s * ex; if (v.x * s < 0) v.x = 0; }
        else { const s = dz >= 0 ? 1 : -1; p.z = k.z + s * ez; if (v.z * s < 0) v.z = 0; }
      }
      // the case: its rim from the inside, its outer walls from the desk
      if (p.y >= RIM.y - 0.04 || p.y + bodyH <= DESK_Y + 0.1) return;
      const ax = Math.abs(p.x), az = Math.abs(p.z);
      if (ax >= RIM.ox + r || az >= RIM.oz + r) return;
      const inX = ax - (RIM.ix - r), inZ = az - (RIM.iz - r);
      if (inX <= 0 && inZ <= 0) return;
      const sx = p.x >= 0 ? 1 : -1, sz = p.z >= 0 ? 1 : -1;
      const outX = RIM.ox + r - ax, outZ = RIM.oz + r - az;
      if (p.y >= PLATE_Y - 0.08 && Math.max(inX, inZ, 0) <= Math.min(outX, outZ)) {
        if (inX > 0) { p.x = sx * (RIM.ix - r); if (v.x * sx > 0) v.x = 0; }
        if (inZ > 0) { p.z = sz * (RIM.iz - r); if (v.z * sz > 0) v.z = 0; }
      } else if (outX < outZ) { p.x = sx * (RIM.ox + r); if (v.x * sx < 0) v.x = 0; }
      else { p.z = sz * (RIM.oz + r); if (v.z * sz < 0) v.z = 0; }
    },
  };
}
export type Physics = ReturnType<typeof createPhysics>;
