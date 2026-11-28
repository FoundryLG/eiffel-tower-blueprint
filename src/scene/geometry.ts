import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Vector3,
} from "three";
import type { Material, Object3D } from "three";

const beamGeometry = new BoxGeometry(1, 1, 1);

export function markSection(object: Object3D, sectionId: string): void {
  object.name = sectionId;
  object.userData.sectionId = sectionId;
}

/** Shared box, scaled per member. `from` and `to` are not mutated. */
export function addBeam(
  group: Group,
  from: Vector3,
  to: Vector3,
  thickness: number,
  material: Material,
  sectionId: string,
): void {
  const direction = new Vector3().subVectors(to, from);
  const length = direction.length();
  if (length < 1e-4) return;

  const mesh = new Mesh(beamGeometry, material);
  mesh.position.copy(from).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize());
  mesh.scale.set(thickness, length, thickness);
  markSection(mesh, sectionId);
  group.add(mesh);
}

/**
 * Invisible face used as a click target. The visible lattice is too thin to
 * hit reliably from a full-tower view. Delete these once a denser mesh exists.
 */
export function addQuad(
  group: Group,
  a: Vector3,
  b: Vector3,
  c: Vector3,
  d: Vector3,
  material: Material,
  sectionId: string,
): void {
  const positions = new Float32Array([
    a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z,
    a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z,
  ]);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();
  const mesh = new Mesh(geometry, material);
  markSection(mesh, sectionId);
  group.add(mesh);
}

export function createPickMaterial(): MeshBasicMaterial {
  return new MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: DoubleSide,
  });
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
