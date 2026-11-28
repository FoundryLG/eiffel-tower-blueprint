import type { FactField, SectionRecord } from "../types.ts";

/**
 * Clickable sections of the schematic tower.
 *
 * Pier names follow this model's axes (+Z north, +X east, -Z south, -X west).
 * They label the meshes. They are not a surveyed orientation of the monument.
 *
 * Do not fill a fact from memory. `validateSections` rejects a todo field that
 * already has text, and a sourced field that has no citation.
 */

export const SECTION_IDS = [
  "pier-north",
  "pier-east",
  "pier-south",
  "pier-west",
  "arches",
  "platform-1",
  "shaft-mid",
  "platform-2",
  "shaft-upper",
  "summit",
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export function todoFact(): FactField {
  return { status: "todo", value: "" };
}

function section(id: SectionId, name: string, modelNote: string): SectionRecord {
  return {
    id,
    name,
    modelNote,
    heightRange: todoFact(),
    materials: todoFact(),
    constructionDates: todoFact(),
    description: todoFact(),
    facts: [],
    drawings: [],
  };
}

export const sections: readonly SectionRecord[] = [
  section(
    "pier-north",
    "North pier",
    "Pier mesh on the model's +Z side, from the ground to the underside of the first platform.",
  ),
  section(
    "pier-east",
    "East pier",
    "Pier mesh on the model's +X side, from the ground to the underside of the first platform.",
  ),
  section(
    "pier-south",
    "South pier",
    "Pier mesh on the model's -Z side, from the ground to the underside of the first platform.",
  ),
  section(
    "pier-west",
    "West pier",
    "Pier mesh on the model's -X side, from the ground to the underside of the first platform.",
  ),
  section(
    "arches",
    "First-level arches",
    "Four arch meshes linking adjacent piers below the first platform.",
  ),
  section(
    "platform-1",
    "First platform",
    "Deck mesh at the top of the four piers.",
  ),
  section(
    "shaft-mid",
    "First-to-second shaft",
    "Tapering lattice between the first and second platforms.",
  ),
  section(
    "platform-2",
    "Second platform",
    "Deck mesh between the middle shaft and the upper shaft.",
  ),
  section(
    "shaft-upper",
    "Upper shaft",
    "Tapering lattice between the second platform and the summit.",
  ),
  section(
    "summit",
    "Summit",
    "Top deck and spire above the upper shaft.",
  ),
];

const DRAWING_KEYS = [
  "title",
  "date",
  "image",
  "sourceArchive",
  "sourceUrl",
  "license",
  "caption",
] as const;

function checkFact(sectionId: string, label: string, field: FactField): string | null {
  if (field.status === "todo") {
    if (field.value.trim() !== "") {
      return `${sectionId}.${label} is marked todo but has a value. Clear it, or mark it sourced and add a citation.`;
    }
    return null;
  }
  if (!field.value.trim()) {
    return `${sectionId}.${label} is marked sourced but the value is empty.`;
  }
  if (!field.source?.title.trim() || !field.source.url.trim()) {
    return `${sectionId}.${label} is marked sourced without a citation title and URL.`;
  }
  return null;
}

/**
 * Throws if the data file and the built meshes disagree, or if a fact
 * pretends to be sourced without a citation.
 */
export function validateSections(meshIds: readonly string[]): void {
  const errors: string[] = [];
  const dataIds = new Set<string>();

  for (const section of sections) {
    if (dataIds.has(section.id)) errors.push(`Duplicate section id ${section.id}.`);
    dataIds.add(section.id);

    const fields: [string, FactField][] = [
      ["heightRange", section.heightRange],
      ["materials", section.materials],
      ["constructionDates", section.constructionDates],
      ["description", section.description],
      ...section.facts.map((field, index): [string, FactField] => [`facts[${index}]`, field]),
    ];
    for (const [label, field] of fields) {
      const error = checkFact(section.id, label, field);
      if (error) errors.push(error);
    }

    for (const drawing of section.drawings) {
      for (const key of DRAWING_KEYS) {
        if (!drawing[key].trim()) {
          errors.push(`${section.id} drawing "${drawing.id || "(missing id)"}" is missing ${key}.`);
        }
      }
    }
  }

  const built = new Set(meshIds);
  for (const id of SECTION_IDS) {
    if (!dataIds.has(id)) errors.push(`No data record for ${id}.`);
    if (!built.has(id)) errors.push(`No mesh for ${id}.`);
  }
  for (const id of meshIds) {
    if (!dataIds.has(id)) errors.push(`Mesh id ${id} is not in the section data.`);
  }

  if (errors.length > 0) {
    throw new Error(`Section data is inconsistent:\n- ${errors.join("\n- ")}`);
  }
}

export function getSection(id: string): SectionRecord | undefined {
  return sections.find((section) => section.id === id);
}
