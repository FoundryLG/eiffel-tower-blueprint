import type { DrawingRecord, FactField, SectionRecord } from "../types.ts";
import { overviewDrawings, plates } from "./drawings.ts";
import { entries } from "./entries.ts";

/**
 * Clickable sections of the schematic tower.
 *
 * Pier names sit on this model's axes (+Z north, -X east, -Z south, +X west),
 * so that seen from above they run clockwise like the pier plans in Eiffel's
 * plates. The model's axes are not a surveyed compass orientation.
 * Section ids appear in shared `#section=` links, so keep them stable.
 *
 * Written entries live in entries.ts. Do not fill a fact from memory. `validateSections` rejects a todo field that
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

/** How the section list is grouped. Every id belongs to exactly one group. */
export const SECTION_GROUPS: readonly { label: string; ids: readonly SectionId[] }[] = [
  { label: "Summit", ids: ["summit", "shaft-upper"] },
  { label: "Platforms", ids: ["platform-2", "shaft-mid", "platform-1"] },
  { label: "Base", ids: ["arches", "pier-north", "pier-east", "pier-south", "pier-west"] },
];

/** Written fields come from entries.ts; pass `extra` to attach drawings. */
function section(
  id: SectionId,
  name: string,
  modelNote: string,
  extra: Partial<Pick<SectionRecord, "drawings">> = {},
): SectionRecord {
  return { id, name, modelNote, ...entries[id], drawings: [], ...extra };
}

export const sections: readonly SectionRecord[] = [
  section(
    "pier-north",
    "North pier",
    "Corner leg on the model's +Z side, from its footing to the underside of the first platform.",
    {
      drawings: [
        plates.excavation,
        plates.foundations,
        plates.bearings,
        plates.firstFloorLayout,
        plates.diagonalSection,
        plates.erection,
      ],
    },
  ),
  section(
    "pier-east",
    "East pier",
    "Corner leg on the model's -X side, from its footing to the underside of the first platform.",
    {
      drawings: [
        plates.excavation,
        plates.foundations,
        plates.bearings,
        plates.firstFloorLayout,
        plates.erection,
      ],
    },
  ),
  section(
    "pier-south",
    "South pier",
    "Corner leg on the model's -Z side, from its footing to the underside of the first platform.",
    {
      drawings: [
        plates.excavation,
        plates.foundations,
        plates.bearings,
        plates.firstFloorLayout,
        plates.diagonalSection,
        plates.erection,
      ],
    },
  ),
  section(
    "pier-west",
    "West pier",
    "Corner leg on the model's +X side, from its footing to the underside of the first platform.",
    {
      drawings: [
        plates.excavation,
        plates.foundations,
        plates.bearings,
        plates.firstFloorLayout,
        plates.erection,
      ],
    },
  ),
  section(
    "arches",
    "First-level arches",
    "Four decorative arches, one on each face, between neighbouring legs below the first platform.",
    {
      drawings: [
        plates.arches,
      ],
    },
  ),
  section(
    "platform-1",
    "First platform",
    "Deck, fascia, and railing at the top of the four lower legs.",
    {
      drawings: [
        plates.arches,
        plates.gallery,
        plates.firstFloorLayout,
        plates.floorElevations,
        plates.erection,
      ],
    },
  ),
  section(
    "shaft-mid",
    "First-to-second shaft",
    "The four lattice legs between the first and second platforms.",
    {
      drawings: [
        plates.diagonalSection,
        plates.erection,
      ],
    },
  ),
  section(
    "platform-2",
    "Second platform",
    "Deck, fascia, and railing between the middle legs and the upper shaft.",
    {
      drawings: [
        plates.floorElevations,
        plates.edouxLift,
        plates.erection,
      ],
    },
  ),
  section(
    "shaft-upper",
    "Upper shaft",
    "Single tapering lattice shaft between the second platform and the summit.",
    {
      drawings: [
        plates.diagonalSection,
        plates.edouxLift,
        plates.erection,
      ],
    },
  ),
  section(
    "summit",
    "Summit",
    "Top decks, cabin, cupola, and antenna above the upper shaft.",
    {
      drawings: [
        plates.upperPart,
        plates.floorElevations,
        plates.erection,
      ],
    },
  ),
];

const DRAWING_KEYS = [
  "id",
  "title",
  "date",
  "image",
  "thumbnail",
  "sourceArchive",
  "sourceUrl",
  "license",
  "caption",
  "credit",
] as const;

function isWebUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

function isDrawingPath(path: string): boolean {
  return path.startsWith("drawings/") && !path.split("/").includes("..") && !/[\\?#]/.test(path);
}

function checkFact(label: string, field: FactField): string | null {
  if (field.status === "todo") {
    if (field.value.trim() !== "") {
      return `${label} is marked todo but has a value. Clear it, or mark it sourced and add a citation.`;
    }
    return null;
  }
  if (!field.value.trim()) {
    return `${label} is marked sourced but the value is empty.`;
  }
  if (!field.source?.title.trim() || !field.source.url.trim()) {
    return `${label} is marked sourced without a citation title and URL.`;
  }
  if (!isWebUrl(field.source.url)) {
    return `${label} has a citation URL that is not http(s): ${field.source.url}`;
  }
  const { accessed } = field.source;
  if (accessed !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(accessed)) {
    return `${label} has an accessed date that is not YYYY-MM-DD: ${accessed}`;
  }
  return null;
}

/**
 * Throws if the data and the built meshes disagree, if a fact pretends to be
 * sourced without a citation, or if a drawing record is incomplete.
 * `npm run build` runs this, so bad data fails the build.
 */
export function validateSections(
  meshIds: readonly string[],
  records: readonly SectionRecord[] = sections,
  overview: readonly DrawingRecord[] = overviewDrawings,
): void {
  const errors: string[] = [];
  const dataIds = new Set<string>();
  // One sheet may appear in several sections, but only as the same record.
  const drawingsById = new Map<string, DrawingRecord>();

  function checkDrawings(owner: string, drawings: readonly DrawingRecord[]): void {
    const idsHere = new Set<string>();
    for (const drawing of drawings) {
      const name = `${owner} drawing "${drawing.id || "(missing id)"}"`;
      for (const key of DRAWING_KEYS) {
        if (!drawing[key].trim()) errors.push(`${name} is missing ${key}.`);
      }
      if (drawing.id) {
        if (idsHere.has(drawing.id)) errors.push(`${name} is listed twice in this section.`);
        idsHere.add(drawing.id);
        const first = drawingsById.get(drawing.id);
        if (!first) drawingsById.set(drawing.id, drawing);
        else if (DRAWING_KEYS.some((key) => first[key] !== drawing[key])) {
          errors.push(`${name} reuses a drawing id with different details.`);
        }
      }
      for (const key of ["image", "thumbnail"] as const) {
        if (drawing[key] && !isDrawingPath(drawing[key])) {
          errors.push(`${name} ${key} must be a path under drawings/: ${drawing[key]}`);
        }
      }
      if (drawing.sourceUrl && !isWebUrl(drawing.sourceUrl)) {
        errors.push(`${name} sourceUrl is not http(s): ${drawing.sourceUrl}`);
      }
    }
  }

  for (const record of records) {
    if (dataIds.has(record.id)) errors.push(`Duplicate section id ${record.id}.`);
    dataIds.add(record.id);

    const fields: [string, FactField][] = [
      ["heightRange", record.heightRange],
      ["materials", record.materials],
      ["constructionDates", record.constructionDates],
      ["description", record.description],
      ...record.facts.map((field, index): [string, FactField] => [`facts[${index}]`, field]),
    ];
    for (const [label, field] of fields) {
      const error = checkFact(`${record.id}.${label}`, field);
      if (error) errors.push(error);
    }

    checkDrawings(record.id, record.drawings);
  }
  checkDrawings("overview", overview);

  const built = new Set(meshIds);
  if (built.size !== meshIds.length) errors.push("Two meshes share a section id.");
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
