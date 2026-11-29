import {
  BoxGeometry,
  BufferGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from "three";
import type { Object3D } from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const UP = new Vector3(0, 1, 0);

/**
 * Geometry collected for one section. `visible` is what gets drawn; `pick` is a
 * simple, roomier hull that is raycast instead of the thin lattice.
 */
export interface Parts {
  visible: BufferGeometry[];
  pick: BufferGeometry[];
}

export function markSection(object: Object3D, sectionId: string): void {
  object.name = sectionId;
  object.userData.sectionId = sectionId;
}

export function sectionIdFromObject(object: Object3D | null): string | null {
  let current: Object3D | null = object;
  while (current) {
    const id = current.userData.sectionId;
    if (typeof id === "string" && id.length > 0) return id;
    current = current.parent;
  }
  return null;
}

/** A square-section member from `from` to `to`. Neither vector is mutated. */
export function addBeam(parts: Parts, from: Vector3, to: Vector3, thickness: number): void {
  const direction = new Vector3().subVectors(to, from);
  const length = direction.length();
  if (length < 1e-4) return;
  const matrix = new Matrix4().compose(
    new Vector3().copy(from).addScaledVector(direction, 0.5),
    new Quaternion().setFromUnitVectors(UP, direction.normalize()),
    new Vector3(thickness, length, thickness),
  );
  parts.visible.push(new BoxGeometry(1, 1, 1).applyMatrix4(matrix));
}

/** Beams joining consecutive points. */
export function addPolyline(parts: Parts, points: readonly Vector3[], thickness: number): void {
  for (let index = 1; index < points.length; index += 1) {
    addBeam(parts, points[index - 1]!, points[index]!, thickness);
  }
}

export function box(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
): BufferGeometry {
  return new BoxGeometry(width, height, depth).translate(x, y, z);
}

/** Four corners of a horizontal quad, in order around its edge. */
export type Ring = [Vector3, Vector3, Vector3, Vector3];

/** A closed hull between two rings, made by moving the corners of a box. */
export function frustum(low: Ring, high: Ring): BufferGeometry {
  const geometry = new BoxGeometry(1, 1, 1);
  const position = geometry.getAttribute("position");
  for (let index = 0; index < position.count; index += 1) {
    const ring = position.getY(index) > 0 ? high : low;
    const east = position.getX(index) > 0;
    const south = position.getZ(index) > 0;
    const corner = ring[south ? (east ? 2 : 3) : east ? 1 : 0];
    position.setXYZ(index, corner.x, corner.y, corner.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** An axis-aligned square ring centred on the vertical axis. */
export function squareRing(half: number, y: number): Ring {
  return [
    new Vector3(-half, y, -half),
    new Vector3(half, y, -half),
    new Vector3(half, y, half),
    new Vector3(-half, y, half),
  ];
}

/** Chords, horizontal ring, and cross-bracing for one bay of a four-sided lattice. */
export function addLatticeBay(
  parts: Parts,
  low: Ring,
  high: Ring,
  size: { chord: number; ring: number; brace: number },
): void {
  for (let index = 0; index < 4; index += 1) {
    const next = (index + 1) % 4;
    const a = low[index]!;
    const b = low[next]!;
    const c = high[index]!;
    const d = high[next]!;
    addBeam(parts, a, c, size.chord);
    addBeam(parts, c, d, size.ring);
    addBeam(parts, a, d, size.brace);
    addBeam(parts, b, c, size.brace);
  }
}

function merge(geometries: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(geometries);
  if (!merged) throw new Error("Section geometry could not be merged");
  for (const geometry of geometries) geometry.dispose();
  merged.computeBoundingSphere();
  return merged;
}

/** Turns collected parts into one drawn mesh and one hidden click mesh. */
export function buildSectionMeshes(
  id: string,
  parts: Parts,
  material: MeshStandardMaterial,
): { visible: Mesh; pick: Mesh } {
  const visible = new Mesh(merge(parts.visible), material);
  // An invisible material is skipped by the renderer but still hit by raycasts.
  const pick = new Mesh(merge(parts.pick), new MeshBasicMaterial({ visible: false }));
  markSection(visible, id);
  markSection(pick, id);
  return { visible, pick };
}
