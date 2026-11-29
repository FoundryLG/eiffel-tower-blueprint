import { Vector3 } from "three";
import { addBeam, addLatticeBay, box, frustum } from "../geometry.ts";
import type { Parts, Ring } from "../geometry.ts";
import { halfWidth, legWidth, lerp, profile } from "../profile.ts";

/** Which corner of the square outline a leg stands on. */
export interface Corner {
  x: 1 | -1;
  z: 1 | -1;
}

/** Cross-section of one leg at height `y`, padded outward and inward by `pad`. */
function legRing(corner: Corner, y: number, pad = 0): Ring {
  const outer = halfWidth(y) + pad;
  const inner = halfWidth(y) - legWidth(y) - pad;
  const xs = [corner.x * outer, corner.x * inner].sort((a, b) => a - b);
  const zs = [corner.z * outer, corner.z * inner].sort((a, b) => a - b);
  return [
    new Vector3(xs[0], y, zs[0]),
    new Vector3(xs[1], y, zs[0]),
    new Vector3(xs[1], y, zs[1]),
    new Vector3(xs[0], y, zs[1]),
  ];
}

/** One curved lattice leg between two heights. */
export function addLeg(parts: Parts, corner: Corner, y0: number, y1: number, bays: number): void {
  for (let bay = 0; bay < bays; bay += 1) {
    const low = lerp(y0, y1, bay / bays);
    const high = lerp(y0, y1, (bay + 1) / bays);
    addLatticeBay(parts, legRing(corner, low), legRing(corner, high), profile);
    parts.pick.push(frustum(legRing(corner, low, 1), legRing(corner, high, 1)));
  }
  const base = legRing(corner, y0);
  for (let index = 0; index < 4; index += 1) {
    addBeam(parts, base[index]!, base[(index + 1) % 4]!, profile.ring);
  }
}

/** Solid block under a leg. */
export function addFooting(parts: Parts, corner: Corner): void {
  const side = legWidth(0) + 5;
  const centre = halfWidth(0) - legWidth(0) / 2;
  parts.visible.push(box(side, 2, side, corner.x * centre, 0.5, corner.z * centre));
  parts.pick.push(box(side, 3, side, corner.x * centre, 1, corner.z * centre));
}
