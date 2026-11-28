import {
  BoxGeometry,
  ConeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  QuadraticBezierCurve3,
  TubeGeometry,
  Vector3,
} from "three";
import type { MeshBasicMaterial } from "three";
import type { SectionId } from "../data/sections.ts";
import { addBeam, addQuad, createPickMaterial, markSection } from "./geometry.ts";
import { lerp, mixRadius, profile } from "./profile.ts";

interface BuiltSection {
  id: SectionId;
  material: MeshStandardMaterial;
}

export interface TowerModel {
  object: Group;
  ids: SectionId[];
  setHighlight(hovered: string | null, selected: string | null): void;
}

const SELECTED = 0xf0d7a2;
const HOVERED = 0xc47a32;

export function createTower(): TowerModel {
  const tower = new Group();
  tower.name = "tower";
  const built: BuiltSection[] = [];

  const piers = [
    { id: "pier-north", x: 0, z: 1 },
    { id: "pier-east", x: 1, z: 0 },
    { id: "pier-south", x: 0, z: -1 },
    { id: "pier-west", x: -1, z: 0 },
  ] as const;

  for (const pier of piers) {
    addSection(tower, built, pier.id, 0x8d6244, (group, material) => {
      buildPier(group, pier.id, pier.x, pier.z, material);
    });
  }

  addSection(tower, built, "arches", 0xc4a06a, (group, material) => {
    for (let index = 0; index < piers.length; index += 1) {
      const from = piers[index];
      const to = piers[(index + 1) % piers.length];
      if (!from || !to) continue;
      buildArch(group, from, to, material);
    }
  });

  const firstDeckRadius = profile.firstRadius + profile.pierHalfTop;
  addSection(tower, built, "platform-1", 0x5c6b73, (group, material) => {
    addDeck(group, "platform-1", profile.firstY, firstDeckRadius, material);
  });

  addSection(tower, built, "shaft-mid", 0x7a5340, (group, material) => {
    buildShaft(
      group,
      "shaft-mid",
      profile.firstY + profile.slab * 0.5,
      profile.secondY - profile.slab * 0.5,
      profile.firstRadius,
      profile.secondRadius,
      profile.midBays,
      material,
    );
  });

  addSection(tower, built, "platform-2", 0x4d5e66, (group, material) => {
    addDeck(group, "platform-2", profile.secondY, profile.secondRadius + profile.secondDeckLip, material);
  });

  addSection(tower, built, "shaft-upper", 0x8d6244, (group, material) => {
    buildShaft(
      group,
      "shaft-upper",
      profile.secondY + profile.slab * 0.5,
      profile.thirdY - profile.slab * 0.5,
      profile.secondRadius,
      profile.thirdRadius,
      profile.upperBays,
      material,
    );
  });

  addSection(tower, built, "summit", 0xd2c3a4, (group, material) => {
    addDeck(group, "summit", profile.thirdY, profile.thirdRadius + profile.thirdDeckLip, material);
    const spireBottom = profile.thirdY + profile.slab * 0.5;
    const spireTop = profile.apexY - profile.spireCone;
    buildShaft(group, "summit", spireBottom, spireTop, profile.thirdRadius, 1.1, profile.spireBays, material);
    const cone = new Mesh(new ConeGeometry(1.15, profile.spireCone, 12), material);
    cone.position.y = spireTop + profile.spireCone / 2;
    markSection(cone, "summit");
    group.add(cone);
  });

  return {
    object: tower,
    ids: built.map((section) => section.id),
    setHighlight(hovered, selected) {
      for (const section of built) {
        const active = section.id === selected;
        const hot = section.id === hovered && !active;
        section.material.emissive.setHex(active ? SELECTED : hot ? HOVERED : 0x000000);
        section.material.emissiveIntensity = active ? 0.55 : hot ? 0.45 : 0;
      }
    },
  };
}

function addSection(
  tower: Group,
  built: BuiltSection[],
  id: SectionId,
  color: number,
  build: (group: Group, material: MeshStandardMaterial) => void,
): void {
  const material = new MeshStandardMaterial({
    color,
    metalness: 0.42,
    roughness: 0.5,
  });
  const group = new Group();
  markSection(group, id);
  build(group, material);
  tower.add(group);
  built.push({ id, material });
}

function buildPier(
  group: Group,
  id: SectionId,
  axisX: number,
  axisZ: number,
  material: MeshStandardMaterial,
): void {
  const pick = createPickMaterial();
  const topY = profile.firstY - profile.slab * 0.5;
  for (let bay = 0; bay < profile.pierBays; bay += 1) {
    const low = pierRing(axisX, axisZ, bay / profile.pierBays, topY);
    const high = pierRing(axisX, axisZ, (bay + 1) / profile.pierBays, topY);
    addLatticeBay(group, id, low, high, material, pick, bay);
  }
  closeRing(group, id, pierRing(axisX, axisZ, 1, topY), material);
}

function pierRing(axisX: number, axisZ: number, t: number, topY: number): Vector3[] {
  const y = lerp(0, topY, t);
  const radius = mixRadius(t, profile.groundRadius, profile.firstRadius, profile.pierExponent);
  const half = lerp(profile.pierHalfGround, profile.pierHalfTop, t);
  const cx = axisX * radius;
  const cz = axisZ * radius;
  return [
    new Vector3(cx + half, y, cz + half),
    new Vector3(cx + half, y, cz - half),
    new Vector3(cx - half, y, cz - half),
    new Vector3(cx - half, y, cz + half),
  ];
}

function buildShaft(
  group: Group,
  id: SectionId,
  y0: number,
  y1: number,
  r0: number,
  r1: number,
  bays: number,
  material: MeshStandardMaterial,
): void {
  const pick = createPickMaterial();
  const ringAt = (t: number): Vector3[] => {
    const y = lerp(y0, y1, t);
    const radius = mixRadius(t, r0, r1, profile.shaftExponent);
    return cardinalRing(radius, y);
  };
  for (let bay = 0; bay < bays; bay += 1) {
    addLatticeBay(group, id, ringAt(bay / bays), ringAt((bay + 1) / bays), material, pick, bay);
  }
  closeRing(group, id, ringAt(1), material);
}

function cardinalRing(radius: number, y: number): Vector3[] {
  return [
    new Vector3(0, y, radius),
    new Vector3(radius, y, 0),
    new Vector3(0, y, -radius),
    new Vector3(-radius, y, 0),
  ];
}

function addLatticeBay(
  group: Group,
  id: SectionId,
  low: Vector3[],
  high: Vector3[],
  material: MeshStandardMaterial,
  pick: MeshBasicMaterial,
  bay: number,
): void {
  for (let index = 0; index < 4; index += 1) {
    const next = (index + 1) % 4;
    const a = low[index];
    const b = low[next];
    const c = high[index];
    const d = high[next];
    if (!a || !b || !c || !d) continue;
    addBeam(group, a, c, profile.chord, material, id);
    addBeam(group, a, b, profile.ring, material, id);
    const braceStart = bay % 2 === 0 ? a : b;
    const braceEnd = bay % 2 === 0 ? d : c;
    addBeam(group, braceStart, braceEnd, profile.brace, material, id);
    addQuad(group, a, b, d, c, pick, id);
  }
}

function closeRing(group: Group, id: SectionId, ring: Vector3[], material: MeshStandardMaterial): void {
  for (let index = 0; index < 4; index += 1) {
    const a = ring[index];
    const b = ring[(index + 1) % 4];
    if (!a || !b) continue;
    addBeam(group, a, b, profile.ring, material, id);
  }
}

function addDeck(
  group: Group,
  id: SectionId,
  y: number,
  cornerRadius: number,
  material: MeshStandardMaterial,
): void {
  const side = cornerRadius * Math.SQRT2;
  const mesh = new Mesh(new BoxGeometry(side, profile.slab, side), material);
  mesh.position.y = y;
  mesh.rotation.y = Math.PI / 4;
  markSection(mesh, id);
  group.add(mesh);
}

function buildArch(
  group: Group,
  from: { x: number; z: number },
  to: { x: number; z: number },
  material: MeshStandardMaterial,
): void {
  const springY = 7;
  const t = springY / profile.firstY;
  const radius = mixRadius(t, profile.groundRadius, profile.firstRadius, profile.pierExponent);
  const half = lerp(profile.pierHalfGround, profile.pierHalfTop, t);
  const inward = radius - half * 0.2;
  const start = new Vector3(from.x * inward + to.x * half, springY, from.z * inward + to.z * half);
  const end = new Vector3(to.x * inward + from.x * half, springY, to.z * inward + from.z * half);
  const crownY = profile.firstY * 0.74;
  const midX = (start.x + end.x) / 2;
  const midZ = (start.z + end.z) / 2;
  const control = new Vector3(midX * 0.88, 2 * crownY - springY, midZ * 0.88);
  const curve = new QuadraticBezierCurve3(start, control, end);
  const visible = new Mesh(new TubeGeometry(curve, 32, profile.archTube, 8, false), material);
  const pick = new Mesh(
    new TubeGeometry(curve, 24, profile.archPick, 6, false),
    createPickMaterial(),
  );
  markSection(visible, "arches");
  markSection(pick, "arches");
  group.add(visible, pick);
}
