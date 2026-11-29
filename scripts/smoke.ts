/**
 * Checks the data and the model without a browser. `npm run build` runs this.
 *  1. Section data is valid and matches the meshes.
 *  2. Every drawing file named in the data exists under public/.
 *  3. Every section can be clicked: from a ring of camera positions, rays are
 *     cast at the whole tower and each section must be the nearest hit somewhere.
 */
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Box3, PerspectiveCamera, Raycaster, Vector2 } from "three";
import { overviewDrawings } from "../src/data/drawings.ts";
import { SECTION_IDS, sections, validateSections } from "../src/data/sections.ts";
import { createTower } from "../src/scene/createTower.ts";
import { sectionIdFromObject } from "../src/scene/geometry.ts";
import { profile } from "../src/scene/profile.ts";

const tower = createTower();
tower.object.updateMatrixWorld(true);
validateSections(tower.ids);

const missingFiles = [...sections.flatMap((section) => section.drawings), ...overviewDrawings]
  .flatMap((drawing) => [drawing.image, drawing.thumbnail])
  .filter((image) => !existsSync(fileURLToPath(new URL(`../public/${image}`, import.meta.url))));
if (missingFiles.length > 0) {
  throw new Error(`Drawing files missing from public/: ${missingFiles.join(", ")}`);
}

const bounds = new Box3().setFromObject(tower.object);
console.log(`tower y ${bounds.min.y.toFixed(1)}..${bounds.max.y.toFixed(1)}; sections ${SECTION_IDS.length}`);
if (bounds.min.y < -1 || Math.abs(bounds.max.y - profile.apexY) > 1) {
  throw new Error(`Unexpected tower bounds y ${bounds.min.y}..${bounds.max.y}`);
}

/** Fewest sampled rays a section needs across all views. */
const MIN_HITS = 40;
const hits = new Map<string, number>(SECTION_IDS.map((id) => [id, 0]));
const camera = new PerspectiveCamera(36, 1.4, 1, 3000);
const raycaster = new Raycaster();
const pointer = new Vector2();

for (let turn = 0; turn < 8; turn += 1) {
  const angle = (turn / 8) * Math.PI * 2 + 0.36;
  camera.position.set(Math.sin(angle) * 620, 250, Math.cos(angle) * 620);
  camera.lookAt(0, profile.apexY / 2, 0);
  camera.updateMatrixWorld();
  for (let x = -0.5; x <= 0.5; x += 0.008) {
    for (let y = -1; y <= 1; y += 0.008) {
      raycaster.setFromCamera(pointer.set(x, y), camera);
      const first = raycaster.intersectObject(tower.pickTarget, true)[0];
      const id = first ? sectionIdFromObject(first.object) : null;
      if (id) hits.set(id, (hits.get(id) ?? 0) + 1);
    }
  }
}

console.log(Object.fromEntries(hits));
const unreachable = [...hits].filter(([, count]) => count < MIN_HITS).map(([id]) => id);
if (unreachable.length > 0) {
  throw new Error(`These sections are hard or impossible to click: ${unreachable.join(", ")}`);
}
console.log("data is valid and every section is clickable");
