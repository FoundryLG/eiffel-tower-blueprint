import { CatmullRomCurve3, Matrix4, TubeGeometry, Vector3 } from "three";
import { addBeam, addPolyline } from "../geometry.ts";
import type { Parts } from "../geometry.ts";
import { halfWidth, legWidth, profile } from "../profile.ts";

const SEGMENTS = 24;
const BAND = 3.4;

/** Point on the +Z face. The face leans in with the tower's outline. */
function onFace(x: number, y: number): Vector3 {
  return new Vector3(x, y, halfWidth(y) - 1.4);
}

function arc(halfSpan: number, crownY: number): Vector3[] {
  const { archSpringY } = profile;
  return Array.from({ length: SEGMENTS + 1 }, (_, index) => {
    const angle = (index / SEGMENTS) * Math.PI;
    return onFace(-Math.cos(angle) * halfSpan, archSpringY + Math.sin(angle) * (crownY - archSpringY));
  });
}

/** One face: a double arch with ties, uprights, and a girder under the first platform. */
function addFace(parts: Parts): void {
  const { archSpringY, archCrownY, firstY, slab } = profile;
  const span = halfWidth(archSpringY) - legWidth(archSpringY);
  const inner = arc(span, archCrownY);
  const outer = arc(span + BAND * 0.6, archCrownY + BAND);
  addPolyline(parts, inner, 0.9);
  addPolyline(parts, outer, 0.7);
  for (let index = 0; index <= SEGMENTS; index += 1) {
    addBeam(parts, inner[index]!, outer[index]!, 0.35);
    if (index < SEGMENTS) addBeam(parts, inner[index]!, outer[index + 1]!, 0.3);
  }

  const girderY = firstY - slab / 2 - 2;
  const girderHalf = halfWidth(girderY) - legWidth(girderY);
  addBeam(parts, onFace(-girderHalf, girderY), onFace(girderHalf, girderY), 0.9);
  for (const point of outer) {
    if (Math.abs(point.x) < girderHalf) addBeam(parts, point, onFace(point.x, girderY), 0.3);
  }

  const middle = arc(span + BAND * 0.3, archCrownY + BAND / 2);
  parts.pick.push(new TubeGeometry(new CatmullRomCurve3(middle), SEGMENTS, 3.6, 6, false));
}

export function addArches(parts: Parts): void {
  const face: Parts = { visible: [], pick: [] };
  addFace(face);
  for (let turn = 0; turn < 4; turn += 1) {
    const rotation = new Matrix4().makeRotationY((turn * Math.PI) / 2);
    parts.visible.push(...face.visible.map((geometry) => geometry.clone().applyMatrix4(rotation)));
    parts.pick.push(...face.pick.map((geometry) => geometry.clone().applyMatrix4(rotation)));
  }
}
