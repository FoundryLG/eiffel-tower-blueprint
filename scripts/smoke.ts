/**
 * Raycast every section from outside its own geometry.
 * Run with `npm run smoke`. No browser and no historical data.
 */
import { Box3, Mesh, Raycaster, Vector3 } from "three";
import type { Object3D } from "three";
import { SECTION_IDS } from "../src/data/sections.ts";
import { sectionIdFromObject } from "../src/scene/geometry.ts";
import { createTower } from "../src/scene/createTower.ts";

const tower = createTower();
tower.object.updateMatrixWorld(true);

const raycaster = new Raycaster();
const missing: string[] = [];

for (const id of SECTION_IDS) {
  const group = tower.object.getObjectByName(id);
  if (!group) {
    missing.push(`${id} (no object)`);
    continue;
  }
  const points = surfacePoints(group, 8);
  if (points.length === 0) {
    missing.push(`${id} (no mesh)`);
    continue;
  }
  const hit = points.some((point) => {
    const origin = point.clone().add(new Vector3(8, 6, 7));
    raycaster.set(origin, point.clone().sub(origin).normalize());
    return raycaster.intersectObject(group, true).some((item) => sectionIdFromObject(item.object) === id);
  });
  if (!hit) missing.push(id);
}

const bounds = new Box3().setFromObject(tower.object);
const minY = bounds.min.y;
const maxY = bounds.max.y;
console.log(`tower y ${minY.toFixed(1)}..${maxY.toFixed(1)}; sections ${SECTION_IDS.length}`);

if (minY < -1 || maxY < 300 || maxY > 400) {
  throw new Error(`Unexpected tower bounds y ${minY}..${maxY}`);
}
if (missing.length > 0) {
  throw new Error(`These sections are not pickable: ${missing.join(", ")}`);
}
console.log("every section is pickable");

function surfacePoints(root: Object3D, limit: number): Vector3[] {
  const points: Vector3[] = [];
  root.traverse((object) => {
    if (points.length >= limit || !(object instanceof Mesh)) return;
    const position = object.geometry.getAttribute("position");
    if (!position || position.count === 0) return;
    object.updateWorldMatrix(true, false);
    const point = new Vector3().fromBufferAttribute(position, Math.floor(position.count / 2));
    point.applyMatrix4(object.matrixWorld);
    points.push(point);
  });
  return points;
}
