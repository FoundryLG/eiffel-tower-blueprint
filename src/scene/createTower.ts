import { Box3, Group, MeshStandardMaterial } from "three";
import type { SectionId } from "../data/sections.ts";
import { buildSectionMeshes } from "./geometry.ts";
import type { Parts } from "./geometry.ts";
import { addArches } from "./parts/arches.ts";
import { addFooting, addLeg } from "./parts/legs.ts";
import type { Corner } from "./parts/legs.ts";
import { addPlatform } from "./parts/platforms.ts";
import { addShaft } from "./parts/shaft.ts";
import { addSummit } from "./parts/summit.ts";
import { halfWidth, legWidth, profile } from "./profile.ts";

export interface TowerModel {
  object: Group;
  /** Hidden hulls used for hover and click. A child of `object`. */
  pickTarget: Group;
  ids: SectionId[];
  /** World-space bounds of one section, used to frame the camera. */
  boundsOf(id: string): Box3 | null;
  setHighlight(hovered: string | null, selected: string | null): void;
}

const SELECTED = 0xffd37a;
const HOVERED = 0xd98a35;

const BRONZE = 0x9a7650;
const DARK_BRONZE = 0x7d5f43;
const GILT = 0xb89560;

/**
 * Corners of the square outline. The whole tower is turned 45 degrees, which
 * puts these four on the model's axes. Seen from above they run clockwise:
 * north, east, south, west, matching the pier plans in Eiffel's plates.
 */
const PIERS: readonly { id: SectionId; corner: Corner }[] = [
  { id: "pier-north", corner: { x: -1, z: 1 } },
  { id: "pier-east", corner: { x: -1, z: -1 } },
  { id: "pier-south", corner: { x: 1, z: -1 } },
  { id: "pier-west", corner: { x: 1, z: 1 } },
];

export function createTower(): TowerModel {
  const tower = new Group();
  tower.name = "tower";
  tower.rotation.y = Math.PI / 4;
  const pickTarget = new Group();
  pickTarget.name = "pick-target";
  tower.add(pickTarget);

  const materials = new Map<SectionId, MeshStandardMaterial>();
  const pickMeshes = new Map<string, Group["children"][number]>();

  function addSection(id: SectionId, color: number, build: (parts: Parts) => void): void {
    const parts: Parts = { visible: [], pick: [] };
    build(parts);
    const material = new MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.46 });
    const { visible, pick } = buildSectionMeshes(id, parts, material);
    tower.add(visible);
    pickTarget.add(pick);
    materials.set(id, material);
    pickMeshes.set(id, pick);
  }

  const { firstY, secondY, thirdY, slab } = profile;
  const legBase = 1.5;

  for (const { id, corner } of PIERS) {
    addSection(id, BRONZE, (parts) => {
      addFooting(parts, corner);
      addLeg(parts, corner, legBase, firstY - slab / 2, profile.pierBays);
    });
  }

  addSection("arches", GILT, addArches);

  addSection("platform-1", DARK_BRONZE, (parts) => {
    addPlatform(parts, firstY, halfWidth(firstY) + 4, halfWidth(firstY) - legWidth(firstY) - 1);
  });

  addSection("shaft-mid", BRONZE, (parts) => {
    for (const { corner } of PIERS) {
      addLeg(parts, corner, firstY + slab / 2, secondY - slab / 2, profile.midBays);
    }
  });

  addSection("platform-2", DARK_BRONZE, (parts) => {
    addPlatform(parts, secondY, halfWidth(secondY) + 3.5, 5);
  });

  addSection("shaft-upper", BRONZE, (parts) => {
    addShaft(parts, secondY + slab / 2, thirdY - slab / 2, profile.upperBays);
  });

  addSection("summit", GILT, addSummit);

  return {
    object: tower,
    pickTarget,
    ids: [...materials.keys()],
    boundsOf(id) {
      const mesh = pickMeshes.get(id);
      if (!mesh) return null;
      tower.updateMatrixWorld(true);
      return new Box3().setFromObject(mesh, true);
    },
    setHighlight(hovered, selected) {
      for (const [id, material] of materials) {
        const active = id === selected;
        const hot = id === hovered && !active;
        material.emissive.setHex(active ? SELECTED : hot ? HOVERED : 0x000000);
        material.emissiveIntensity = active ? 0.5 : hot ? 0.35 : 0;
      }
    },
  };
}
