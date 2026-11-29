import { Vector3 } from "three";
import { addBeam, box } from "../geometry.ts";
import type { Parts } from "../geometry.ts";
import { profile } from "../profile.ts";

/** Posts and a handrail around a square edge. */
export function addRailing(parts: Parts, half: number, y: number, spacing: number): void {
  const height = 2.2;
  const posts = Math.max(2, Math.round((half * 2) / spacing));
  const corners = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
  ] as const;
  for (let side = 0; side < 4; side += 1) {
    const [ax, az] = corners[side]!;
    const [bx, bz] = corners[(side + 1) % 4]!;
    addBeam(parts, new Vector3(ax, y + height, az), new Vector3(bx, y + height, bz), 0.35);
    for (let post = 0; post < posts; post += 1) {
      const t = post / posts;
      const foot = new Vector3(ax + (bx - ax) * t, y, az + (bz - az) * t);
      addBeam(parts, foot, foot.clone().setY(y + height), 0.25);
    }
  }
}

/**
 * A square deck with fascia and railing, centred on height `y`.
 * `opening` is half the side of the central hole; 0 gives a solid deck.
 */
export function addPlatform(parts: Parts, y: number, half: number, opening: number): void {
  const { slab } = profile;
  if (opening > 0) {
    const band = half - opening;
    const offset = opening + band / 2;
    for (const sign of [-1, 1]) {
      parts.visible.push(box(half * 2, slab, band, 0, y, sign * offset));
      parts.visible.push(box(band, slab, opening * 2, sign * offset, y, 0));
    }
    addRailing(parts, opening, y + slab / 2, 4);
  } else {
    parts.visible.push(box(half * 2, slab, half * 2, 0, y, 0));
  }
  // Fascia: a thin upright strip just under each outer edge.
  for (const sign of [-1, 1]) {
    parts.visible.push(box(half * 2, 1.4, 0.6, 0, y - slab / 2 - 0.7, sign * (half - 0.3)));
    parts.visible.push(box(0.6, 1.4, half * 2, sign * (half - 0.3), y - slab / 2 - 0.7, 0));
  }
  addRailing(parts, half - 0.2, y + slab / 2, 2.8);
  // Taller than the slab so the platform is easy to click.
  parts.pick.push(box(half * 2 + 2, 9, half * 2 + 2, 0, y + 0.5, 0));
}
